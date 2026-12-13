-- Tasks 6.3 and 6.4: the startup's roadmap (milestones), monthly KPIs, achievements, and the
-- answers to forwarded opportunities. Each startup reads and writes only its own rows while its
-- panel is open; admins read everything. A summary per startup (startup_progress) is kept up to
-- date by the database and goes to Yönetim with the hourly pull.

-- ---------------------------------------------------------------- milestone template
create table public.milestone_templates (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  title text not null check (length(trim(title)) between 1 and 200),
  description text check (length(description) <= 2000),
  sort integer not null default 0
);
insert into public.milestone_templates (title, description, sort, created_by) values
  ('Fikir doğrulama', 'Problemi en az on olası müşteriyle konuşarak doğrula.', 10, null),
  ('MVP', 'Çekirdek değeri gösteren ilk çalışan sürümü kullanıcıya aç.', 20, null),
  ('İlk müşteri', 'İlk ödeme yapan ya da sözleşme imzalayan müşteriyi kazan.', 30, null),
  ('Düzenli gelir', 'Üç ay üst üste düzenli gelir elde et.', 40, null),
  ('Yatırıma hazırlık', 'Veri odası, finansal tablo ve hikâyeyi hazırla.', 50, null);

-- ---------------------------------------------------------------- milestones
create table public.startup_milestones (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  description text check (length(description) <= 2000),
  due_date date,
  done_at timestamptz,
  sort integer not null default 0,
  source text not null default 'custom' check (source in ('template', 'custom', 'referral')),
  referral_id uuid unique references public.referrals (id) on delete set null
);
create index on public.startup_milestones (startup_id, sort);

-- ---------------------------------------------------------------- KPIs
create table public.kpi_definitions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  -- null: a common KPI every startup sees; otherwise the startup's own KPI
  startup_id uuid references public.startups (id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  unit text not null default 'count' check (unit in ('count', 'currency', 'people', 'percent')),
  sort integer not null default 0,
  archived boolean not null default false
);
create unique index kpi_definitions_name on public.kpi_definitions (coalesce(startup_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));
insert into public.kpi_definitions (name, unit, sort, created_by) values
  ('Aktif kullanıcı', 'count', 10, null),
  ('Müşteri sayısı', 'count', 20, null),
  ('Gelir', 'currency', 30, null),
  ('Ekip büyüklüğü', 'people', 40, null);

create table public.kpi_measurements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  kpi_id uuid not null references public.kpi_definitions (id) on delete cascade,
  -- first day of the month the value belongs to
  period date not null check (extract(day from period) = 1),
  value numeric(16, 2) not null check (value >= 0),
  unique (startup_id, kpi_id, period)
);
create index on public.kpi_measurements (kpi_id);

-- A startup writes values only for common KPIs and its own.
create function private.kpi_measurement_check() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.kpi_definitions d
    where d.id = new.kpi_id and (d.startup_id is null or d.startup_id = new.startup_id)
  ) then
    raise exception 'kpi_not_available' using errcode = '23514';
  end if;
  if new.period > date_trunc('month', now() at time zone 'Europe/Istanbul')::date then
    raise exception 'future_period' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger kpi_measurement_check before insert or update on public.kpi_measurements
  for each row execute function private.kpi_measurement_check();

-- ---------------------------------------------------------------- achievements
create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 200),
  description text check (length(description) <= 2000),
  achieved_on date,
  link_url text check (link_url ~* '^https?://[^\s/]+\.[^\s]+$' and length(link_url) <= 2000),
  -- the startup's own "sitede göster" approval; only approved rows reach the site
  startup_approved boolean not null default false,
  referral_id uuid unique references public.referrals (id) on delete set null
);
create index on public.achievements (startup_id);

-- ---------------------------------------------------------------- referrals: the startup's status (6.4)
alter table public.referrals
  add column deadline_at timestamptz,
  add column status text check (status in ('will_apply', 'passed', 'applied', 'accepted', 'rejected'));
grant update (status) on public.referrals to authenticated;

-- The old two-way answer follows the status, so an older Yönetim still reads it; the answer
-- time is the database's.
create function private.referral_status_answer() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    new.response := case
      when new.status in ('will_apply', 'applied', 'accepted') then 'interested'::public.referral_response
      when new.status in ('passed', 'rejected') then 'declined'::public.referral_response
      else new.response end;
    new.responded_at := now();
  end if;
  return new;
end;
$$;
create trigger referral_status_answer before update of status on public.referrals
  for each row execute function private.referral_status_answer();

-- "Başvuracağız" puts the deadline on the roadmap; "Kabul" drafts an achievement.
create function private.referral_status_effects() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is not distinct from old.status then
    return new;
  end if;
  perform set_config('studyo.system_origin', 'on', true);
  if new.status = 'will_apply' then
    insert into public.startup_milestones (startup_id, title, description, due_date, sort, source, referral_id, created_by)
    values (new.startup_id, left('Başvuru: ' || new.title, 200), left(new.summary, 2000),
            (new.deadline_at at time zone 'Europe/Istanbul')::date,
            coalesce((select max(sort) from public.startup_milestones where startup_id = new.startup_id), 0) + 10,
            'referral', new.id, (select auth.uid()))
    on conflict (referral_id) do nothing;
  elsif new.status = 'accepted' then
    insert into public.achievements (startup_id, title, description, achieved_on, link_url, referral_id, created_by)
    values (new.startup_id, left(new.title, 200), null, (now() at time zone 'Europe/Istanbul')::date,
            case when new.link_url ~* '^https?://[^\s/]+\.[^\s]+$' then new.link_url end, new.id, (select auth.uid()))
    on conflict (referral_id) do nothing;
  end if;
  perform set_config('studyo.system_origin', '', true);
  return new;
end;
$$;
create trigger referral_status_effects after update of status on public.referrals
  for each row execute function private.referral_status_effects();

-- ---------------------------------------------------------------- the template for new members
create function public.add_milestone_template(p_startup uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  added integer;
begin
  if (select auth.uid()) is not null and not private.is_admin()
     and p_startup is distinct from private.current_startup_id() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if exists (select 1 from public.startup_milestones where startup_id = p_startup and source = 'template') then
    return 0;
  end if;
  perform set_config('studyo.system_origin', 'on', true);
  insert into public.startup_milestones (startup_id, title, description, sort, source, created_by)
  select p_startup, t.title, t.description, t.sort, 'template', (select auth.uid())
  from public.milestone_templates t order by t.sort;
  get diagnostics added = row_count;
  perform set_config('studyo.system_origin', '', true);
  return added;
end;
$$;
revoke all on function public.add_milestone_template(uuid) from public, anon;
grant execute on function public.add_milestone_template(uuid) to authenticated, service_role;

-- A startup that becomes a Stüdyo member gets the template once.
create function private.startup_template_on_membership() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.membership = 'studio' and (tg_op = 'INSERT' or old.membership is distinct from 'studio') then
    perform public.add_milestone_template(new.id);
  end if;
  return new;
end;
$$;
create trigger startup_template_on_membership after insert or update of membership on public.startups
  for each row execute function private.startup_template_on_membership();

-- ---------------------------------------------------------------- progress summary (sync-out)
create function private.refresh_startup_progress(p_startup uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Europe/Istanbul')::date;
begin
  if p_startup is null or not exists (select 1 from public.startups where id = p_startup) then
    return;
  end if;
  insert into public.startup_progress
    (startup_id, current_stage, last_kpi_entry_at, overdue_step_count, next_deadline_at, reported_at, created_by)
  select p_startup,
    (select m.title from public.startup_milestones m
      where m.startup_id = p_startup and m.done_at is not null and m.source <> 'referral'
      order by m.sort desc, m.done_at desc limit 1),
    (select max(k.updated_at) from public.kpi_measurements k where k.startup_id = p_startup),
    (select count(*) from public.startup_milestones m
      where m.startup_id = p_startup and m.done_at is null and m.due_date < today)::integer,
    (select (min(m.due_date) + time '23:59') at time zone 'Europe/Istanbul' from public.startup_milestones m
      where m.startup_id = p_startup and m.done_at is null and m.due_date >= today),
    now(), null
  on conflict (startup_id) do update set
    current_stage = excluded.current_stage,
    last_kpi_entry_at = excluded.last_kpi_entry_at,
    overdue_step_count = excluded.overdue_step_count,
    next_deadline_at = excluded.next_deadline_at,
    reported_at = excluded.reported_at;
end;
$$;

create function private.progress_touch() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    perform private.refresh_startup_progress(old.startup_id);
  end if;
  if tg_op in ('INSERT', 'UPDATE') and (tg_op = 'INSERT' or new.startup_id is distinct from old.startup_id) then
    perform private.refresh_startup_progress(new.startup_id);
  end if;
  return null;
end;
$$;
create trigger progress_touch after insert or update or delete on public.startup_milestones
  for each row execute function private.progress_touch();
create trigger progress_touch after insert or update or delete on public.kpi_measurements
  for each row execute function private.progress_touch();

-- Overdue counts change with the calendar, not only with edits: refreshed daily by hatirlatma.
create function public.refresh_all_startup_progress() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  s record;
  n integer := 0;
begin
  for s in select id from public.startups where panel_enabled loop
    perform private.refresh_startup_progress(s.id);
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.refresh_all_startup_progress() from public, anon, authenticated;
grant execute on function public.refresh_all_startup_progress() to service_role;

-- ---------------------------------------------------------------- triggers, RLS
do $$
declare t text;
begin
  foreach t in array array['milestone_templates', 'startup_milestones', 'kpi_definitions', 'kpi_measurements', 'achievements'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
  -- the startup's own rows: read and write while the panel is open; admins read all
  foreach t in array array['startup_milestones', 'kpi_measurements', 'achievements'] loop
    execute format('create policy "admin or own startup read" on public.%I for select to authenticated
      using ((select private.is_admin()) or startup_id = (select private.current_startup_id()))', t);
    execute format('create policy "own startup insert" on public.%I for insert to authenticated
      with check (startup_id = (select private.current_startup_id()))', t);
    execute format('create policy "own startup update" on public.%I for update to authenticated
      using (startup_id = (select private.current_startup_id()))
      with check (startup_id = (select private.current_startup_id()))', t);
    execute format('create policy "own startup delete" on public.%I for delete to authenticated
      using (startup_id = (select private.current_startup_id()))', t);
  end loop;
end $$;

-- A milestone or achievement that came from a referral or the template keeps its origin; only
-- the database (the referral and template functions) sets it.
create function private.origin_guard() returns trigger
language plpgsql set search_path = '' as $$
declare
  n jsonb := to_jsonb(new);
  o jsonb;
begin
  if (select auth.uid()) is null or (select private.is_admin())
     or coalesce(current_setting('studyo.system_origin', true), '') = 'on' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if coalesce(n->>'source', 'custom') <> 'custom' or new.referral_id is not null then
      raise exception 'source_is_set_by_the_system' using errcode = '42501';
    end if;
  else
    o := to_jsonb(old);
    if n->>'source' is distinct from o->>'source' or new.referral_id is distinct from old.referral_id then
      raise exception 'source_is_set_by_the_system' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
create trigger origin_guard before insert or update on public.startup_milestones
  for each row execute function private.origin_guard();
create trigger origin_guard before insert or update on public.achievements
  for each row execute function private.origin_guard();

-- templates and KPI definitions: everyone signed in reads; admins write common ones;
-- a startup writes its own KPIs
create policy "signed in read" on public.milestone_templates for select to authenticated using (true);
create policy "admin write" on public.milestone_templates for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "common or own read" on public.kpi_definitions for select to authenticated
  using (startup_id is null or (select private.is_admin()) or startup_id = (select private.current_startup_id()));
create policy "admin or own write" on public.kpi_definitions for insert to authenticated
  with check ((startup_id is null and (select private.is_admin())) or startup_id = (select private.current_startup_id()));
create policy "admin or own update" on public.kpi_definitions for update to authenticated
  using ((startup_id is null and (select private.is_admin())) or startup_id = (select private.current_startup_id()))
  with check ((startup_id is null and (select private.is_admin())) or startup_id = (select private.current_startup_id()));
create policy "admin or own delete" on public.kpi_definitions for delete to authenticated
  using ((startup_id is null and (select private.is_admin())) or startup_id = (select private.current_startup_id()));

-- ---------------------------------------------------------------- the site: approved achievements only
create view public.public_achievements as
  select a.id, a.title, a.description, a.achieved_on, a.link_url, ps.name as startup_name, ps.slug as startup_slug
  from public.achievements a
  join public.startups s on s.id = a.startup_id
  join public.pub_startups ps on ps.yonetim_org_id = s.yonetim_org_id
  where a.startup_approved and s.panel_enabled;
grant select on public.public_achievements to anon, authenticated;

-- Template for the seeded and existing Stüdyo members.
select public.add_milestone_template(id) from public.startups where membership = 'studio';
