-- Task 4B.8: one sign-in for everyone (Google, LinkedIn, GitHub or an e-mail link). A new account
-- is created on first sign-in; the account is complete only after the welcome step, where the
-- member gives name, headline, interests and the KVKK consent. Profiles stay private by default.
-- The providers themselves are switched on in the Supabase dashboard (not here).

alter table public.profiles
  add column interests text[] not null default '{}'
    constraint profiles_interests_size check (cardinality(interests) <= 20),
  -- set by complete_onboarding(); until then the profile page shows the welcome step
  add column onboarded_at timestamptz,
  -- photo the provider gave (LinkedIn, Google, GitHub); shown only when no photo was uploaded
  add column provider_avatar_url text
    constraint profiles_provider_avatar_url check (
      provider_avatar_url is null
      or (length(provider_avatar_url) <= 1000 and provider_avatar_url ~* '^https://[^\s/]+\.[^\s]+$')),
  -- GitHub login of a member who signed in with GitHub; set by the database, not by the member
  add column github_username text
    constraint profiles_github_username check (
      github_username is null or github_username ~ '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$'),
  add column show_github_repos boolean not null default false;

create function private.short_items(items text[], max_length integer) returns boolean
language sql immutable set search_path = '' as $$
  select array_position(items, null) is null
     and not exists (select 1 from unnest(items) i where length(i) > max_length or trim(i) = '');
$$;

alter table public.profiles
  add constraint profiles_interest_items check (private.short_items(interests, 60));

-- Members who signed up with the 4.7 form already gave consent and their name.
update public.profiles set onboarded_at = coalesce(kvkk_consent_at, now())
where kvkk_consent_at is not null;

-- Name, photo and GitHub login from the provider's metadata (LinkedIn OIDC: name, picture;
-- Google: full_name, avatar_url; GitHub: user_name, avatar_url). The e-mail form still sends
-- full_name and kvkk_consent.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}');
  photo text := coalesce(meta ->> 'avatar_url', meta ->> 'picture');
  login text := meta ->> 'user_name';
begin
  insert into public.profiles (id, full_name, role, created_by, kvkk_consent_at, onboarded_at,
                               provider_avatar_url, github_username)
  values (
    new.id,
    nullif(trim(left(coalesce(meta ->> 'full_name', meta ->> 'name'), 120)), ''),
    'member',
    null,
    case when (meta ->> 'kvkk_consent') = 'true' then now() end,
    null,
    case when photo ~* '^https://[^\s/]+\.[^\s]+$' and length(photo) <= 1000 then photo end,
    case when coalesce(new.raw_app_meta_data ->> 'provider', '') = 'github'
              and login ~ '^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$' then login end
  );
  return new;
end;
$$;

-- Members cannot set consent, the welcome step, the provider photo or the GitHub login
-- themselves; complete_onboarding() is the only way (it raises a transaction-local flag).
create or replace function private.guard_profile_columns() returns trigger
language plpgsql set search_path = '' as $$
declare
  onboarding boolean := coalesce(current_setting('studyo.onboarding', true), '') = 'on';
begin
  if (select auth.uid()) is not null and not (select private.is_admin()) then
    if new.role is distinct from old.role
       or new.startup_id is distinct from old.startup_id
       or new.suspended_at is distinct from old.suspended_at
       or new.id is distinct from old.id
       or (new.provider_avatar_url is distinct from old.provider_avatar_url and new.provider_avatar_url is not null)
       or (new.github_username is distinct from old.github_username and new.github_username is not null)
       or (not onboarding and (new.kvkk_consent_at is distinct from old.kvkk_consent_at
                               or new.onboarded_at is distinct from old.onboarded_at)) then
      raise exception 'only an admin can change role, startup, consent or suspension' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- The welcome step. Consent is required; the time of the first consent is kept.
create function public.complete_onboarding(
  p_full_name text, p_headline text, p_interests text[], p_kvkk boolean
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then
    raise exception 'not_signed_in' using errcode = '42501';
  end if;
  if p_kvkk is not true then
    raise exception 'kvkk_required' using errcode = 'P0001';
  end if;
  if nullif(trim(p_full_name), '') is null then
    raise exception 'name_required' using errcode = 'P0001';
  end if;
  perform set_config('studyo.onboarding', 'on', true);
  update public.profiles
     set full_name = left(trim(p_full_name), 120),
         headline = nullif(left(trim(coalesce(p_headline, '')), 120), ''),
         interests = coalesce((select array_agg(distinct left(trim(i), 60))
                               from unnest(coalesce(p_interests, '{}')) i
                               where trim(i) <> ''), '{}'),
         kvkk_consent_at = coalesce(kvkk_consent_at, now()),
         onboarded_at = coalesce(onboarded_at, now())
   where id = (select auth.uid());
  perform set_config('studyo.onboarding', 'off', true);
end;
$$;
revoke all on function public.complete_onboarding(text, text, text[], boolean) from public, anon;
grant execute on function public.complete_onboarding(text, text, text[], boolean) to authenticated;

-- Public cards: the same open profiles, now with interests, the provider photo and, when the
-- member chose it, the GitHub login for the repository list. Columns are added at the end.
create or replace view public.public_profiles as
  select id, full_name, headline, bio, city, avatar_path, linkedin_url, x_url, instagram_url,
         github_url, website_url, updated_at,
         interests, provider_avatar_url,
         case when show_github_repos then github_username end as github_username
  from public.profiles
  where profile_public and suspended_at is null;
