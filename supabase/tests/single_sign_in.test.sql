-- Task 4B.8: a provider sign-in fills name, photo and GitHub login; the account is complete only
-- after the welcome step with KVKK consent; members cannot fake consent, photo or GitHub login.
begin;
select plan(14);

insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data, aud, role)
values
  ('00000000-0000-4000-8000-0000000c4b81', 'linkedin@example.test',
   '{"name":"Örnek LinkedIn Üye","picture":"https://media.example.test/a.jpg"}', '{"provider":"linkedin_oidc"}',
   'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-0000000c4b82', 'github@example.test',
   '{"full_name":"Örnek GitHub Üye","user_name":"ornek-kod","avatar_url":"javascript:alert(1)"}', '{"provider":"github"}',
   'authenticated', 'authenticated'),
  ('00000000-0000-4000-8000-0000000c4b83', 'eposta@example.test', '{}', '{"provider":"email"}',
   'authenticated', 'authenticated');

select is((select row(full_name, provider_avatar_url, github_username, kvkk_consent_at is null, onboarded_at is null)::text
  from public.profiles where id = '00000000-0000-4000-8000-0000000c4b81'),
  '("Örnek LinkedIn Üye",https://media.example.test/a.jpg,,t,t)', 'LinkedIn name and photo are prefilled; not complete yet');
select is((select row(github_username, provider_avatar_url)::text from public.profiles where id = '00000000-0000-4000-8000-0000000c4b82'),
  '(ornek-kod,)', 'GitHub login kept, a non-https photo dropped');
select is((select profile_public from public.profiles where id = '00000000-0000-4000-8000-0000000c4b83'), false,
  'profiles are private by default');

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000c4b81","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$select public.complete_onboarding('Örnek Ad', 'Örnek başlık', '{Yazılım}', false)$$,
  'P0001', 'kvkk_required', 'no consent, no account');
select throws_ok($$update public.profiles set kvkk_consent_at = now() where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  '42501', null, 'consent cannot be written directly');
select throws_ok($$update public.profiles set onboarded_at = now() where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  '42501', null, 'nor the welcome step');
select throws_ok($$update public.profiles set github_username = 'baskasi' where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  '42501', null, 'nor a GitHub login');
select throws_ok($$update public.profiles set provider_avatar_url = 'https://example.test/b.jpg' where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  '42501', null, 'nor a provider photo');
select lives_ok($$select public.complete_onboarding(' Örnek Ad ', 'Örnek başlık', '{Yazılım, Tasarım, " "}', true)$$,
  'the welcome step with consent completes the account');
select is((select row(full_name, headline, interests, kvkk_consent_at is not null, onboarded_at is not null)::text
  from public.profiles where id = '00000000-0000-4000-8000-0000000c4b81'),
  '("Örnek Ad","Örnek başlık","{Tasarım,Yazılım}",t,t)', 'name, headline, interests and consent are stored');
select lives_ok($$update public.profiles set provider_avatar_url = null where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  'a member can remove the provider photo');
select throws_ok($$update public.profiles set interests = array[repeat('x', 61)] where id = '00000000-0000-4000-8000-0000000c4b81'$$,
  '23514', null, 'interests are short');
reset role;

-- GitHub repositories appear on the open card only when the member chose so.
update public.profiles set profile_public = true where id = '00000000-0000-4000-8000-0000000c4b82';
set local role anon;
select is((select github_username from public.public_profiles where id = '00000000-0000-4000-8000-0000000c4b82'), null,
  'the GitHub login stays hidden by default');
reset role;
update public.profiles set show_github_repos = true where id = '00000000-0000-4000-8000-0000000c4b82';
set local role anon;
select is((select github_username from public.public_profiles where id = '00000000-0000-4000-8000-0000000c4b82'), 'ornek-kod',
  'and shows when chosen');
reset role;

select * from finish();
rollback;
