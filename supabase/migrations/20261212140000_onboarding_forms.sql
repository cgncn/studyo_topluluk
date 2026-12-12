-- Onboarding forms (Çağan, 12/12/2026): the forms become short, one-question-per-screen flows.
--
-- 1) Fikrini getir: one choice (problem, technology, idea) and one open answer. The answer is
--    kept in idea_submissions.problem; the old detail fields become optional, because the team
--    asks about them later, only when an idea is worth looking into.
-- 2) Kurucu olarak başvur: which path (own idea, a Stüdyo venture, a specific call), the role
--    wished for in a founding team, a one-sentence idea summary, and a link to the idea the
--    member already sent (so nothing is asked twice). Time commitment moves to the first talk.
-- 3) Harita kaydı: adding stays open to anyone; updating or removing a listing needs a sign-in
--    with an address on the listing's own domain (or its exact contact address), checked here.
--    Nobody can remove someone else's startup.

-- ------------------------------------------------------------------ Fikrini getir
alter table public.idea_submissions
  add column kind text check (kind in ('problem', 'technology', 'idea')),
  add column link text check (length(link) <= 2000 and link ~* '^https?://[^\s/]+\.[^\s]+$'),
  alter column audience drop not null,
  alter column current_state drop not null,
  alter column owner_role drop not null,
  alter column time_commitment drop not null;

comment on column public.idea_submissions.problem is
  'The one open answer of the flow (its question depends on kind); older rows: the problem.';

-- ------------------------------------------------------------------ Kurucu olarak başvur
alter table public.founder_applications
  add column path text check (path in ('own_idea', 'studio_venture', 'call')),
  add column role text check (length(role) between 1 and 100),
  add column role_note text check (length(role_note) <= 500),
  add column idea_summary text check (length(idea_summary) between 5 and 300),
  add column idea_id uuid references public.idea_submissions (id) on delete set null,
  alter column time_commitment drop not null;

-- A member can only point at an idea they sent themselves.
create function private.founder_idea_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.idea_id is not null and (select auth.uid()) is not null and not exists (
    select 1 from public.idea_submissions i
    where i.id = new.idea_id and i.created_by = new.created_by
  ) then
    raise exception 'idea_not_yours' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger founder_idea_guard before insert or update of idea_id on public.founder_applications
  for each row execute function private.founder_idea_guard();

-- ------------------------------------------------------------------ pull for Yönetim
-- Same shape as before plus the new fields. Empty strings stand in for the now optional text
-- fields, so a Yönetim that still expects text keeps working.
create or replace function public.founding_pull(p_since timestamptz) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'idea_submissions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'title', i.title, 'problem', i.problem,
        'audience', coalesce(i.audience, ''), 'sector', i.sector,
        'current_state', coalesce(i.current_state, ''), 'owner_role', coalesce(i.owner_role, ''),
        'time_commitment', coalesce(i.time_commitment, ''), 'status', i.status::text,
        'kind', i.kind, 'link', i.link,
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
        'time_commitment', coalesce(f.time_commitment, ''),
        'interested_projects', to_jsonb(f.interested_projects),
        'has_cv', f.cv_path is not null, 'status', f.status::text,
        'path', f.path, 'role', f.role, 'role_note', f.role_note,
        'idea_summary', f.idea_summary, 'idea_id', f.idea_id,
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

-- ------------------------------------------------------------------ Harita kaydı
-- Free mail providers prove nothing about a company: there only the exact contact address counts.
create function private.is_free_mail(p_domain text) returns boolean
language sql immutable set search_path = '' as $$
  select lower(p_domain) = any (array[
    'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.com.tr', 'outlook.com', 'outlook.com.tr',
    'live.com', 'msn.com', 'yahoo.com', 'yahoo.com.tr', 'icloud.com', 'me.com', 'yandex.com',
    'yandex.com.tr', 'proton.me', 'protonmail.com', 'mail.ru', 'gmx.com', 'aol.com'
  ]);
$$;

-- Host of a web address without "www.", lower case; null for anything else.
create function private.web_host(p_url text) returns text
language sql immutable set search_path = '' as $$
  select nullif(regexp_replace(lower(substring(p_url from '^https?://([^/:?#\s]+)')), '^www\.', ''), '');
$$;

-- Whether an address may change a listing: the listing's contact address itself, or any
-- address on the domain of its website or contact address (not on a free mail domain).
create function private.owns_listing(p_email text, p_website text, p_contact text) returns boolean
language sql immutable set search_path = '' as $$
  with e as (select lower(trim(p_email)) as email, split_part(lower(trim(p_email)), '@', 2) as domain)
  select coalesce(
    e.email <> '' and (
      e.email = lower(trim(p_contact))
      or (not private.is_free_mail(e.domain) and e.domain in (
        private.web_host(p_website), split_part(lower(trim(p_contact)), '@', 2)
      ))
    ), false)
  from e;
$$;

-- Update or removal request for one listing, by a signed-in owner. Returns the tracking code.
create function public.submit_listing_change(
  p_listing_id uuid,
  p_action text,
  p_payload jsonb default '{}'
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  addr text;
  listing record;
  code text;
begin
  if uid is null then
    raise exception 'sign_in_required' using errcode = 'P0001';
  end if;
  if p_action not in ('update', 'remove') then
    raise exception 'invalid_action' using errcode = 'P0001';
  end if;
  if jsonb_typeof(coalesce(p_payload, '{}')) <> 'object' or length(p_payload::text) > 5000 then
    raise exception 'invalid_payload' using errcode = 'P0001';
  end if;
  select email into addr from auth.users where id = uid;
  select id, name, website, contact_email into listing from public.pub_startups where id = p_listing_id;
  if listing.id is null then
    raise exception 'listing_not_found' using errcode = 'P0001';
  end if;
  if not private.owns_listing(addr, listing.website, listing.contact_email) then
    raise exception 'not_listing_owner' using errcode = '42501';
  end if;

  insert into public.applications (type, applicant_name, email, payload, kvkk_consent_at, created_by)
  values (
    'map_listing',
    coalesce((select nullif(trim(full_name), '') from public.profiles where id = uid), addr),
    lower(addr),
    -- only the fields of the form; the verified facts come last so they cannot be overwritten
    (select coalesce(jsonb_object_agg(key, value), '{}') from jsonb_each(coalesce(p_payload, '{}'))
       where key in ('sector', 'address', 'website', 'contact_email', 'note'))
      || jsonb_build_object('action', p_action, 'listing_id', listing.id,
                            'startup_name', listing.name, 'verified_email', lower(addr)),
    now(),
    uid
  )
  returning tracking_code into code;
  return code;
end;
$$;

revoke all on function public.submit_listing_change(uuid, text, jsonb) from public, anon;
grant execute on function public.submit_listing_change(uuid, text, jsonb) to authenticated;

-- Only additions come through the public form. Any other map request must carry an address
-- verified here: the creator's own sign-in address, and it must own the listing.
create function private.map_listing_add_only() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  addr text;
begin
  if new.type <> 'map_listing' or coalesce(new.payload->>'action', 'add') = 'add' then
    return new;
  end if;
  select lower(email) into addr from auth.users where id = new.created_by;
  if addr is null or new.payload->>'verified_email' is distinct from addr or not exists (
    select 1 from public.pub_startups s
    where s.id::text = new.payload->>'listing_id'
      and private.owns_listing(addr, s.website, s.contact_email)
  ) then
    raise exception 'listing_change_needs_sign_in' using errcode = 'P0001';
  end if;
  return new;
end;
$$;
create trigger map_listing_add_only before insert on public.applications
  for each row execute function private.map_listing_add_only();
