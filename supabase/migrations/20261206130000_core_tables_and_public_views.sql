-- Topluluk core tables, pub_ tables fed by sync-in, RLS, and the public_* views (task 2.2).
-- Roles in profiles.role: admin (site admin), startup (Studio member or approved independent startup user),
-- member (registered member). Visitors are anon. Every table has id, created_at, updated_at, created_by.
-- The website reads only public_* views; anon has no direct table access.

-- ---------------------------------------------------------------- enums
create type public.user_role as enum ('admin', 'startup', 'member');
create type public.membership_kind as enum ('studio', 'independent', 'none');
create type public.application_type as enum ('startup', 'map_listing', 'independent_startup');
create type public.application_status as enum ('new', 'in_review', 'accepted', 'rejected');

-- ---------------------------------------------------------------- helpers
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------- startups
-- Filled by sync-in from Yonetim (organizations that are startups). Topluluk has no organizations table.
create table public.startups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_org_id uuid not null unique,
  name text not null,
  sector text,
  website text,
  contact_email text,
  studio_member boolean not null default false,
  membership public.membership_kind not null default 'none',
  panel_enabled boolean not null default false
);

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  full_name text,
  role public.user_role not null default 'member',
  startup_id uuid references public.startups (id) on delete set null,
  headline text,
  bio text,
  city text,
  avatar_path text,
  linkedin_url text,
  x_url text,
  instagram_url text,
  github_url text,
  website_url text,
  profile_public boolean not null default false,
  kvkk_consent_at timestamptz,
  suspended_at timestamptz,
  check (role <> 'startup' or startup_id is not null)
);

create function private.current_app_role() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and p.suspended_at is null
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.current_app_role() = 'admin', false)
$$;

create function private.current_startup_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.startup_id from public.profiles p
  where p.id = (select auth.uid()) and p.suspended_at is null and p.role = 'startup'
$$;

revoke execute on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;

-- Every new user starts as a member.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role, created_by)
  values (new.id, new.raw_user_meta_data ->> 'full_name', 'member', null);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Members edit their own profile fields; role, startup, consent and suspension are admin-only
-- (the service role, which has no auth.uid(), is exempt).
create function private.guard_profile_columns() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not (select private.is_admin()) then
    if new.role is distinct from old.role
       or new.startup_id is distinct from old.startup_id
       or new.suspended_at is distinct from old.suspended_at
       or new.id is distinct from old.id then
      raise exception 'only an admin can change role, startup or suspension' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger guard_profile_columns
  before update on public.profiles
  for each row execute function private.guard_profile_columns();

-- ---------------------------------------------------------------- applications (form entries)
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  type public.application_type not null,
  applicant_name text,
  email text,
  payload jsonb not null default '{}',
  status public.application_status not null default 'new',
  -- shown to the applicant after submitting; /basvuru-durumu looks a status up by it (task 4.3)
  tracking_code text not null unique default encode(extensions.gen_random_bytes(6), 'hex'),
  kvkk_consent_at timestamptz
);

-- ---------------------------------------------------------------- pub_ tables (written only by sync-in)
create table public.pub_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  name text not null,
  sector text,
  stage text,
  team_size integer,
  repo_url text
);

create table public.pub_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  type text not null default 'event',
  title text not null,
  starts_at timestamptz,
  ends_at timestamptz,
  venue text,
  participant_count integer not null default 0
);

create table public.pub_news (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  title text not null,
  slug text not null unique,
  body_markdown text,
  cover_path text,
  published_at timestamptz
);

create table public.pub_startups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_org_id uuid not null unique,
  name text not null,
  sector text,
  address text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  website text,
  contact_email text,
  studio_member boolean not null default false
);

-- Cumulative figures only: no per-company amounts, no investor field.
create table public.pub_investment_totals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  cumulative_amount numeric(16, 2) not null default 0 check (cumulative_amount >= 0),
  investment_count integer not null default 0 check (investment_count >= 0)
);

create table public.pub_investments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  company_name text not null,
  closed_year smallint not null check (closed_year between 2000 and 2100)
);

-- ---------------------------------------------------------------- indexes and triggers
create index on public.profiles (startup_id);
create index on public.applications (type, status);

do $$
declare t text;
begin
  foreach t in array array[
    'startups', 'profiles', 'applications', 'pub_projects', 'pub_events', 'pub_news', 'pub_startups',
    'pub_investment_totals', 'pub_investments'
  ] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- policies
-- pub_ tables: no policy and no grant for any user role; only sync-in (service role) writes.
do $$
declare t text;
begin
  foreach t in array array[
    'pub_projects', 'pub_events', 'pub_news', 'pub_startups', 'pub_investment_totals', 'pub_investments'
  ] loop
    execute format('revoke all on public.%I from authenticated', t);
  end loop;
end $$;

-- startups: admin reads all, a startup user reads their own; written only by sync-in.
create policy "admin or own startup read" on public.startups for select to authenticated
  using ((select private.is_admin()) or id = (select private.current_startup_id()));
revoke insert, update, delete, truncate on public.startups from authenticated;

-- profiles: own row or admin. Nobody inserts or deletes through the API (trigger / cascade).
create policy "own or admin read" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "own or admin update" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (id = (select auth.uid()) or (select private.is_admin()));
revoke insert, delete, truncate on public.profiles from authenticated;

-- applications: anyone may submit (with consent); only admin reads and decides.
create policy "anyone submits with consent" on public.applications for insert to anon, authenticated
  with check (status = 'new' and kvkk_consent_at is not null);
create policy "admin read" on public.applications for select to authenticated
  using ((select private.is_admin()));
create policy "admin update" on public.applications for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
grant insert on public.applications to anon;
revoke delete, truncate on public.applications from authenticated;

-- ---------------------------------------------------------------- public views (the only anon surface)
-- Views run with their owner's rights, so they can read the pub_ tables and count rows.
create view public.public_startups as
  select name, sector, address, lat, lng, website, contact_email, studio_member, updated_at
  from public.pub_startups;

create view public.public_events as
  select id, type, title, starts_at, ends_at, venue, participant_count, updated_at
  from public.pub_events;

create view public.public_projects as
  select id, name, sector, stage, team_size, repo_url, updated_at
  from public.pub_projects;

-- Long format so later tasks can add metrics (open and solved requests, task 6.5).
create view public.public_counters as
  select 'members'::text as metric, count(*)::bigint as value, now() as updated_at
    from public.profiles
  union all
  select 'events', count(*), coalesce(max(updated_at), now()) from public.pub_events
  union all
  select 'participants', coalesce(sum(participant_count), 0)::bigint, coalesce(max(updated_at), now()) from public.pub_events
  union all
  select 'applications', count(*), coalesce(max(created_at), now()) from public.applications
  union all
  select 'projects', count(*), coalesce(max(updated_at), now()) from public.pub_projects;

grant select on public.public_startups, public.public_events, public.public_projects, public.public_counters
  to anon, authenticated;

-- Tables created later never get anon grants by default.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role postgres in schema public revoke all on functions from anon;
