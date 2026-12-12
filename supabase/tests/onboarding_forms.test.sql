-- Onboarding forms (12/12/2026): the short idea, the founder path with a link to the member's own
-- idea, and map listing changes only by a signed-in owner of the listing's domain.
begin;
select plan(17);

insert into auth.users (id, email, raw_user_meta_data, aud, role)
values ('00000000-0000-4000-8000-0000000b1a01', 'kurucu@example.test', '{"full_name":"Örnek Kurucu"}', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000b1a02', 'baska@example.test', '{"full_name":"Örnek Başka"}', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000b1a03', 'ali@ornekfirma.test', '{"full_name":"Örnek Sahip"}', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000b1a04', 'birisi@gmail.com', '{"full_name":"Örnek Gmail"}', 'authenticated', 'authenticated');

insert into public.pub_startups (id, yonetim_org_id, name, website, contact_email)
values ('00000000-0000-4000-8000-0000000b1a10', '00000000-0000-4000-8000-0000000b1a11', 'Örnek Firma', 'https://www.ornekfirma.test/', 'iletisim@ornekfirma.test'),
       ('00000000-0000-4000-8000-0000000b1a12', '00000000-0000-4000-8000-0000000b1a13', 'Örnek Gmail Girişimi', null, 'girisim@gmail.com');

update public.founding_settings set forms_open = true;

-- ---------------------------------------------------------------- idea: one choice, one answer
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000b1a01","role":"authenticated"}', true);
set local role authenticated;
select lives_ok($$insert into public.idea_submissions (id, kind, title, problem, kvkk_consent_at, terms_accepted_at)
  values ('00000000-0000-4000-8000-0000000b1a20', 'problem', 'Örnek başlık', 'Örnek: küçük atölyeler yedek parçayı geç buluyor.', now(), now())$$,
  'an idea needs only the choice, a title and the answer');
select throws_ok($$insert into public.idea_submissions (kind, title, problem, kvkk_consent_at, terms_accepted_at)
  values ('başka', 'Örnek başlık', 'Örnek cevap cümlesi.', now(), now())$$,
  '23514', null, 'the choice is one of three');
select throws_ok($$insert into public.idea_submissions (kind, title, problem, link, kvkk_consent_at, terms_accepted_at)
  values ('technology', 'Örnek başlık', 'Örnek cevap cümlesi.', 'javascript:alert(1)', now(), now())$$,
  '23514', null, 'the link is a web address');

-- ---------------------------------------------------------------- founder: path, role, own idea
select lives_ok($$insert into public.founder_applications (path, role, idea_id, kvkk_consent_at, terms_accepted_at)
  values ('own_idea', 'Teknik kurucu', '00000000-0000-4000-8000-0000000b1a20', now(), now())$$,
  'a founder application with a path, a role and the member''s own idea');
select is((select path from public.founder_applications), 'own_idea', 'the path is stored');
select throws_ok($$insert into public.founder_applications (path, kvkk_consent_at, terms_accepted_at)
  values ('başka', now(), now())$$, '23514', null, 'the path is one of three');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000b1a02","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$insert into public.founder_applications (path, idea_id, kvkk_consent_at, terms_accepted_at)
  values ('own_idea', '00000000-0000-4000-8000-0000000b1a20', now(), now())$$,
  '42501', 'idea_not_yours', 'nobody can attach another member''s idea');
reset role;

select ok((select (public.founding_pull(null)->'founder_applications'->0->>'role') = 'Teknik kurucu'
           and (public.founding_pull(null)->'idea_submissions'->0->>'kind') = 'problem'
           and (public.founding_pull(null)->'idea_submissions'->0->>'audience') = ''),
  'the pull carries the new fields and empty text for the optional ones');

-- ---------------------------------------------------------------- map listing changes
select ok(private.owns_listing('ali@ornekfirma.test', 'https://www.ornekfirma.test/', null), 'the website''s domain counts');
select ok(private.owns_listing('girisim@gmail.com', null, 'girisim@gmail.com'), 'the exact contact address counts');
select ok(not private.owns_listing('birisi@gmail.com', null, 'girisim@gmail.com'), 'a free mail domain alone does not');

set local role anon;
select throws_ok($$select public.submit_listing_change('00000000-0000-4000-8000-0000000b1a10', 'remove', '{}')$$,
  '42501', null, 'a visitor cannot request a change');
select throws_ok($$select public.submit_application('map_listing', 'Örnek Kişi', 'ali@ornekfirma.test',
  '{"action":"remove","listing_id":"00000000-0000-4000-8000-0000000b1a10","verified_email":"ali@ornekfirma.test"}', true)$$,
  'P0001', 'listing_change_needs_sign_in', 'the public form cannot remove a listing, whatever it claims');
select lives_ok($$select public.submit_application('map_listing', 'Örnek Kişi', 'yeni@ornek.test',
  '{"action":"add","startup_name":"Örnek Yeni","address":"Örnek adres"}', true)$$,
  'anyone can still ask to add a startup');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000b1a04","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$select public.submit_listing_change('00000000-0000-4000-8000-0000000b1a12', 'remove', '{}')$$,
  '42501', 'not_listing_owner', 'another gmail user cannot remove a gmail listing');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000b1a03","role":"authenticated"}', true);
set local role authenticated;
select lives_ok($$select public.submit_listing_change('00000000-0000-4000-8000-0000000b1a10', 'update',
  '{"address":"Örnek yeni adres","verified_email":"sahte@baska.test","action":"remove"}')$$,
  'the owner asks for a change');
reset role;
select is((select payload->>'action' || ' ' || (payload->>'verified_email') from public.applications
           where payload->>'listing_id' = '00000000-0000-4000-8000-0000000b1a10'),
  'update ali@ornekfirma.test', 'the verified facts cannot be overwritten by the form');

select * from finish();
rollback;
