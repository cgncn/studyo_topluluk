-- Task 4B.7: Kuruluş. Three tabs on /kurulus:
--   1) Kütüphanemiz: the public list of projects looking for a team (pub_library_projects,
--      written only by sync-in from Yönetim's Yayınla).
--   2) Fikrini getir: a signed-in member's idea (idea_submissions).
--   3) Kurucu olmak için başvur: a member's founder application with CV and portfolio
--      (founder_applications, portfolio_items, private buckets).
-- What a member sends is visible to that member only: no anon access, no other member, no
-- public view. Yönetim pulls it hourly through sync-out (service role) and sends the status back.
-- Submissions can be switched off with a setting (closed by default until the legal texts are
-- approved).

-- ------------------------------------------------------------------ settings
create table public.founding_settings (
  id boolean primary key default true check (id),
  updated_at timestamptz not null default now(),
  forms_open boolean not null default false
);
insert into public.founding_settings (id) values (true);
create trigger set_updated_at before update on public.founding_settings
  for each row execute function public.set_updated_at();
alter table public.founding_settings enable row level security;
create policy "everyone reads" on public.founding_settings for select to anon, authenticated using (true);
create policy "admin updates" on public.founding_settings for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
revoke insert, delete, truncate on public.founding_settings from anon, authenticated;
revoke update on public.founding_settings from anon;

create function private.founding_forms_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select forms_open from public.founding_settings), false);
$$;

-- ------------------------------------------------------------------ Kütüphanemiz (public)
create table public.pub_library_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  kind text not null check (kind in ('project', 'library_idea')),
  title text not null,
  summary text,
  sector text,
  stage text,
  roles text[] not null default '{}',
  source_url text check (source_url ~* '^https?://'),
  sort integer not null default 0
);
create trigger set_updated_at before update on public.pub_library_projects
  for each row execute function public.set_updated_at();
alter table public.pub_library_projects enable row level security;
revoke all on public.pub_library_projects from anon, authenticated;

create view public.public_library_projects as
  select yonetim_id as id, kind, title, summary, sector, stage, roles, source_url, sort, updated_at
  from public.pub_library_projects;
grant select on public.public_library_projects to anon, authenticated;

-- ------------------------------------------------------------------ private submissions
create type public.founding_status as enum ('new', 'in_review', 'projectized', 'team_forming', 'closed');

create table public.idea_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (length(title) between 3 and 200),
  problem text not null check (length(problem) between 10 and 4000),
  audience text not null check (length(audience) between 2 and 1000),
  sector text check (length(sector) <= 200),
  current_state text not null check (length(current_state) between 2 and 2000),
  owner_role text not null check (length(owner_role) between 2 and 500),
  time_commitment text not null check (length(time_commitment) between 1 and 200),
  kvkk_consent_at timestamptz not null,
  terms_accepted_at timestamptz not null,
  status public.founding_status not null default 'new'
);
create index on public.idea_submissions (created_by);
create index on public.idea_submissions (updated_at);

create table public.founder_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() unique references auth.users (id) on delete cascade,
  about text check (length(about) <= 4000),
  skills text[] not null default '{}' check (cardinality(skills) <= 30),
  sectors text[] not null default '{}' check (cardinality(sectors) <= 20),
  time_commitment text not null check (length(time_commitment) between 1 and 200),
  -- ids of pub_library_projects rows (their Yönetim ids, stable across publishes)
  interested_projects uuid[] not null default '{}' check (cardinality(interested_projects) <= 20),
  -- object path in the private "cv" bucket: <member id>/<file>.pdf
  cv_path text check (cv_path ~ '^[0-9a-f-]{36}/[^/]+\.pdf$'),
  kvkk_consent_at timestamptz not null,
  terms_accepted_at timestamptz not null,
  status public.founding_status not null default 'new'
);
create index on public.founder_applications (updated_at);

create table public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (length(title) between 1 and 200),
  description text check (length(description) <= 2000),
  url text check (url ~* '^https?://[^\s/]+\.[^\s]+$'),
  -- object path in the private "portfolio" bucket: <member id>/<file>
  image_path text check (image_path ~ '^[0-9a-f-]{36}/[^/]+$'),
  sort smallint not null default 0
);
create index on public.portfolio_items (created_by);

do $$
declare t text;
begin
  foreach t in array array['idea_submissions', 'founder_applications', 'portfolio_items'] loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('create policy "owner reads" on public.%I for select to authenticated using (created_by = (select auth.uid()))', t);
    execute format('create policy "owner inserts" on public.%I for insert to authenticated with check (created_by = (select auth.uid()))', t);
    execute format('create policy "owner updates" on public.%I for update to authenticated
      using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()))', t);
    execute format('create policy "owner deletes" on public.%I for delete to authenticated using (created_by = (select auth.uid()))', t);
  end loop;
end $$;

-- Members cannot set the status or back-date consent; forms can be closed; the service role
-- (sync-in, no auth.uid()) is exempt so Yönetim's status reaches the member.
create function private.founding_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if tg_table_name <> 'portfolio_items' and not private.founding_forms_open() then
      raise exception 'forms_closed' using errcode = 'P0001',
        hint = 'Başvurular şu an kapalı.';
    end if;
    if tg_table_name <> 'portfolio_items' then
      new.status := 'new';
      new.kvkk_consent_at := now();
      new.terms_accepted_at := now();
    end if;
  elsif tg_table_name <> 'portfolio_items' then
    if new.status is distinct from old.status then
      raise exception 'status_is_set_by_studio' using errcode = '42501';
    end if;
    new.kvkk_consent_at := old.kvkk_consent_at;
    new.terms_accepted_at := old.terms_accepted_at;
  end if;
  return new;
end;
$$;

create trigger founding_guard before insert or update on public.idea_submissions
  for each row execute function private.founding_guard();
create trigger founding_guard before insert or update on public.founder_applications
  for each row execute function private.founding_guard();
create trigger founding_guard before insert on public.portfolio_items
  for each row execute function private.founding_guard();

-- A changed portfolio marks the application as changed, so the hourly pull picks it up.
create function private.touch_founder_application() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.founder_applications set updated_at = now()
  where created_by = coalesce(new.created_by, old.created_by);
  return null;
end;
$$;
create trigger touch_founder_application after insert or update or delete on public.portfolio_items
  for each row execute function private.touch_founder_application();

-- ------------------------------------------------------------------ private buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cv', 'cv', false, 5242880, array['application/pdf']),
  ('portfolio', 'portfolio', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

do $$
declare b text;
begin
  foreach b in array array['cv', 'portfolio'] loop
    execute format($p$create policy "member reads own %1$s" on storage.objects for select to authenticated
      using (bucket_id = %1$L and (storage.foldername(name))[1] = (select auth.uid())::text)$p$, b);
    execute format($p$create policy "member writes own %1$s" on storage.objects for insert to authenticated
      with check (bucket_id = %1$L and (storage.foldername(name))[1] = (select auth.uid())::text)$p$, b);
    execute format($p$create policy "member updates own %1$s" on storage.objects for update to authenticated
      using (bucket_id = %1$L and (storage.foldername(name))[1] = (select auth.uid())::text)$p$, b);
    execute format($p$create policy "member deletes own %1$s" on storage.objects for delete to authenticated
      using (bucket_id = %1$L and (storage.foldername(name))[1] = (select auth.uid())::text)$p$, b);
  end loop;
end $$;

-- ------------------------------------------------------------------ pull for Yönetim
-- Called by sync-out with the secret key only. Name and e-mail travel because a founder
-- application or an idea is personal by nature (as with the 4.3 application form).
create function public.founding_pull(p_since timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'idea_submissions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'title', i.title, 'problem', i.problem, 'audience', i.audience,
        'sector', i.sector, 'current_state', i.current_state, 'owner_role', i.owner_role,
        'time_commitment', i.time_commitment, 'status', i.status::text,
        'submitter_name', p.full_name, 'submitter_email', u.email,
        'created_at', to_char(i.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'updated_at', to_char(i.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
      ) order by i.updated_at)
      from public.idea_submissions i
      join auth.users u on u.id = i.created_by
      left join public.profiles p on p.id = i.created_by
      where p_since is null or i.updated_at > p_since
    ), '[]'),
    'founder_applications', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', f.id, 'applicant_name', p.full_name, 'applicant_email', u.email,
        'about', f.about, 'skills', to_jsonb(f.skills), 'sectors', to_jsonb(f.sectors),
        'time_commitment', f.time_commitment, 'interested_projects', to_jsonb(f.interested_projects),
        'has_cv', f.cv_path is not null, 'status', f.status::text,
        'portfolio', coalesce((
          select jsonb_agg(jsonb_build_object('title', pi.title, 'description', pi.description, 'url', pi.url)
                           order by pi.sort, pi.created_at)
          from public.portfolio_items pi where pi.created_by = f.created_by
        ), '[]'),
        'created_at', to_char(f.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        'updated_at', to_char(f.updated_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')
      ) order by f.updated_at)
      from public.founder_applications f
      join auth.users u on u.id = f.created_by
      left join public.profiles p on p.id = f.created_by
      where p_since is null or f.updated_at > p_since
    ), '[]')
  );
$$;
revoke all on function public.founding_pull(timestamptz) from public, anon, authenticated;
grant execute on function public.founding_pull(timestamptz) to service_role;
