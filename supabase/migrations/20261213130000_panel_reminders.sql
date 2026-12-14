-- Task 6.3: e-mail reminders for startup panel users. On the 1st of each month: enter the KPIs.
-- 7 days and 1 day before an open milestone's date: the milestone is near. The daily
-- `hatirlatma` Edge Function asks for the day's list, sends it with Resend and logs each send;
-- the log key makes the same reminder go only once.

create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.panel_reminder_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  key text not null unique,
  email text not null,
  kind text not null check (kind in ('kpi', 'milestone')),
  status text not null check (status in ('sent', 'failed', 'logged')),
  error text
);
alter table public.panel_reminder_log enable row level security;
revoke all on public.panel_reminder_log from anon, authenticated;
grant select on public.panel_reminder_log to authenticated;
create policy "admin read" on public.panel_reminder_log for select to authenticated
  using ((select private.is_admin()));

-- The reminders of one day (Istanbul calendar). One row per address and reminder; already logged
-- ones are left out.
create function public.panel_reminders_due(p_day date) returns table (
  key text, email text, kind text, startup_name text, title text, due_date date
)
language sql stable security definer set search_path = '' as $$
  with users as (
    select p.startup_id, lower(u.email) as email, s.name as startup_name
    from public.profiles p
    join auth.users u on u.id = p.id
    join public.startups s on s.id = p.startup_id and s.panel_enabled
    where p.role = 'startup' and p.suspended_at is null and u.email is not null
  ),
  due as (
    select 'kpi:' || to_char(p_day, 'YYYY-MM') || ':' || x.email as key, x.email, 'kpi' as kind,
           x.startup_name, null::text as title, null::date as due_date
    from users x
    where extract(day from p_day) = 1
    union all
    select 'milestone:' || m.id || ':' || m.due_date || ':' || (m.due_date - p_day) || ':' || x.email,
           x.email, 'milestone', x.startup_name, m.title, m.due_date
    from users x
    join public.startup_milestones m on m.startup_id = x.startup_id
    where m.done_at is null and m.due_date - p_day in (7, 1)
  )
  select d.key, d.email, d.kind, d.startup_name, d.title, d.due_date from due d
  where not exists (select 1 from public.panel_reminder_log l where l.key = d.key and l.status in ('sent', 'logged'))
  order by d.email, d.kind;
$$;
revoke all on function public.panel_reminders_due(date) from public, anon, authenticated;
grant execute on function public.panel_reminders_due(date) to service_role;

-- ---------------------------------------------------------------- daily run, 09:00 Istanbul
-- Same pattern as Yönetim: a random token in Vault shared by cron and the function; the function
-- address is Vault `hatirlatma_url` (set by hand per environment). Without it the job does nothing.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'hatirlatma_token') then
    perform vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'hatirlatma_token',
      'shared token between cron and the hatirlatma Edge Function'
    );
  end if;
end;
$$;

create function private.run_hatirlatma() returns void
language plpgsql security definer set search_path = '' as $$
declare
  url text;
  token text;
begin
  select decrypted_secret into url from vault.decrypted_secrets where name = 'hatirlatma_url';
  select decrypted_secret into token from vault.decrypted_secrets where name = 'hatirlatma_token';
  if url is null or token is null or url !~ '/hatirlatma$' then
    return;
  end if;
  perform net.http_post(
    url := url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || token),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
end;
$$;
revoke execute on function private.run_hatirlatma() from public, anon, authenticated;

create function public.check_hatirlatma_token(candidate text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from vault.decrypted_secrets
    where name = 'hatirlatma_token' and decrypted_secret = candidate
  );
$$;
revoke execute on function public.check_hatirlatma_token(text) from public, anon, authenticated;
grant execute on function public.check_hatirlatma_token(text) to service_role;

select cron.schedule('panel-hatirlatma-daily', '0 6 * * *', 'select private.run_hatirlatma()');
