-- Tables the sync contract needs on the Topluluk side (task 2.4):
--   referrals        opportunity cards forwarded from Yonetim to a startup; the startup's answer goes back on the hourly pull
--   startup_progress per-startup summary pulled by Yonetim (filled by the startup panel in stage 5)
-- Both are written by sync-in / sync-out (service role) except the answer columns of a referral.

create type public.referral_response as enum ('interested', 'declined');

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  startup_id uuid not null references public.startups (id) on delete cascade,
  title text not null,
  summary text,
  link_url text,
  response public.referral_response,
  responded_at timestamptz
);

create table public.startup_progress (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  startup_id uuid not null unique references public.startups (id) on delete cascade,
  current_stage text,
  last_kpi_entry_at timestamptz,
  overdue_step_count integer not null default 0 check (overdue_step_count >= 0),
  next_deadline_at timestamptz,
  reported_at timestamptz not null default now()
);

create index on public.referrals (startup_id);

do $$
declare t text;
begin
  foreach t in array array['referrals', 'startup_progress'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- referrals: admin and the owning startup read; the startup may only set its answer.
create policy "admin or own startup read" on public.referrals for select to authenticated
  using ((select private.is_admin()) or startup_id = (select private.current_startup_id()));
create policy "own startup answers" on public.referrals for update to authenticated
  using (startup_id = (select private.current_startup_id()))
  with check (startup_id = (select private.current_startup_id()));
revoke insert, update, delete, truncate on public.referrals from authenticated;
grant update (response, responded_at) on public.referrals to authenticated;

-- startup_progress: admin and the owning startup read; written by the service role.
create policy "admin or own startup read" on public.startup_progress for select to authenticated
  using ((select private.is_admin()) or startup_id = (select private.current_startup_id()));
revoke insert, update, delete, truncate on public.startup_progress from authenticated;
