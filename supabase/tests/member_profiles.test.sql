-- Task 4.7: consent on sign-up, URL checks, public cards without e-mail.
begin;
select plan(12);

insert into auth.users (id, email, raw_user_meta_data, aud, role)
values ('00000000-0000-4000-8000-0000000c0a01', 'acik@example.test',
        '{"full_name":"Örnek Açık Üye","kvkk_consent":"true"}', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000c0a02', 'kapali@example.test',
        '{"full_name":"Örnek Kapalı Üye"}', 'authenticated', 'authenticated');

select isnt((select kvkk_consent_at from public.profiles where id = '00000000-0000-4000-8000-0000000c0a01'),
  null, 'consent from the sign-up form is stored');
select is((select role::text from public.profiles where id = '00000000-0000-4000-8000-0000000c0a01'),
  'member', 'a site sign-up is a member');

-- as the first member
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000c0a01","role":"authenticated"}', true);
set local role authenticated;
select lives_ok($$update public.profiles set profile_public = true, headline = 'Örnek başlık',
  linkedin_url = 'https://www.linkedin.com/in/ornek', github_url = 'https://github.com/ornek',
  x_url = 'https://x.com/ornek', website_url = 'https://ornek.test'
  where id = '00000000-0000-4000-8000-0000000c0a01'$$, 'valid links are saved');
select throws_ok($$update public.profiles set linkedin_url = 'http://linkedin.com/in/ornek'
  where id = '00000000-0000-4000-8000-0000000c0a01'$$, '23514', null, 'http is refused');
select throws_ok($$update public.profiles set instagram_url = 'https://instagram.com.kotu.test/ornek'
  where id = '00000000-0000-4000-8000-0000000c0a01'$$, '23514', null, 'another domain is refused');
select throws_ok($$update public.profiles set github_url = 'https://gitlab.com/ornek'
  where id = '00000000-0000-4000-8000-0000000c0a01'$$, '23514', null, 'the wrong platform is refused');
select throws_ok($$update public.profiles set kvkk_consent_at = null
  where id = '00000000-0000-4000-8000-0000000c0a01'$$, '42501', null, 'a member cannot change the consent time');
select is((select count(*)::int from public.profiles where id = '00000000-0000-4000-8000-0000000c0a02'),
  0, 'a member cannot read another profile');
reset role;

-- anon
set local role anon;
select is((select count(*)::int from public.public_profiles where id = '00000000-0000-4000-8000-0000000c0a01'),
  1, 'an open profile is public');
select is((select count(*)::int from public.public_profiles where id = '00000000-0000-4000-8000-0000000c0a02'),
  0, 'a closed profile is not public');
reset role;
select ok(not exists (select 1 from information_schema.columns where table_schema = 'public'
  and table_name = 'public_profiles' and column_name ilike '%mail%'), 'no e-mail column in the public view');
select is((select value from public.public_counters where metric = 'members'),
  (select count(*) from auth.users), 'members counter is the number of registered users');

select * from finish();
rollback;
