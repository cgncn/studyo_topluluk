-- Task 4.7: site membership and public profile cards.

-- Sign-up through the site form carries the consent in the user metadata; the time is stored.
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, role, created_by, kvkk_consent_at)
  values (
    new.id,
    nullif(trim(left(new.raw_user_meta_data ->> 'full_name', 120)), ''),
    'member',
    null,
    case when (new.raw_user_meta_data ->> 'kvkk_consent') = 'true' then now() end
  );
  return new;
end;
$$;

-- Social links: https only and only the platform's own domain (or a subdomain of it).
alter table public.profiles
  add constraint profiles_full_name_length check (full_name is null or length(full_name) <= 120),
  add constraint profiles_headline_length check (headline is null or length(headline) <= 120),
  add constraint profiles_bio_length check (bio is null or length(bio) <= 600),
  add constraint profiles_city_length check (city is null or length(city) <= 80),
  add constraint profiles_linkedin_url check (
    linkedin_url is null or (length(linkedin_url) <= 300
      and linkedin_url ~* '^https://([a-z0-9-]+\.)*linkedin\.com(/[^\s]*)?$')),
  add constraint profiles_x_url check (
    x_url is null or (length(x_url) <= 300
      and x_url ~* '^https://([a-z0-9-]+\.)*(x|twitter)\.com(/[^\s]*)?$')),
  add constraint profiles_instagram_url check (
    instagram_url is null or (length(instagram_url) <= 300
      and instagram_url ~* '^https://([a-z0-9-]+\.)*instagram\.com(/[^\s]*)?$')),
  add constraint profiles_github_url check (
    github_url is null or (length(github_url) <= 300
      and github_url ~* '^https://([a-z0-9-]+\.)*github\.com(/[^\s]*)?$')),
  add constraint profiles_website_url check (
    website_url is null or (length(website_url) <= 300
      and website_url ~* '^https://[a-z0-9-]+(\.[a-z0-9-]+)+(:[0-9]+)?(/[^\s]*)?$')),
  add constraint profiles_avatar_path check (
    avatar_path is null or avatar_path ~ ('^' || id::text || '/[A-Za-z0-9._-]+$'));

-- Members cannot rewrite the time they gave consent either.
create or replace function private.guard_profile_columns() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not (select private.is_admin()) then
    if new.role is distinct from old.role
       or new.startup_id is distinct from old.startup_id
       or new.suspended_at is distinct from old.suspended_at
       or new.kvkk_consent_at is distinct from old.kvkk_consent_at
       or new.id is distinct from old.id then
      raise exception 'only an admin can change role, startup, consent or suspension' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- Public cards: only profiles the member opened, never suspended ones; no e-mail (profiles has
-- none, auth.users is not joined), no role, startup or consent fields.
create view public.public_profiles as
  select id, full_name, headline, bio, city, avatar_path, linkedin_url, x_url, instagram_url,
         github_url, website_url, updated_at
  from public.profiles
  where profile_public and suspended_at is null;

grant select on public.public_profiles to anon, authenticated;

-- Profile photos: public bucket (cards are public), 2 MB, images only, one folder per member.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "member writes own avatar" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "member updates own avatar" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "member deletes own avatar" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
