-- Task 4B.7: a member's idea, founder application, portfolio and CV are visible to that member
-- only; anon and other members see nothing through any table, view or bucket. Forms can be
-- closed; members cannot set a status. The library list is public through its view.
begin;
select plan(22);

insert into auth.users (id, email, raw_user_meta_data, aud, role)
values ('00000000-0000-4000-8000-0000000c4b01', 'fikir@example.test', '{"full_name":"Örnek Fikir Sahibi"}', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000c4b02', 'baska@example.test', '{"full_name":"Örnek Başka Üye"}', 'authenticated', 'authenticated');

insert into public.pub_library_projects (yonetim_id, kind, title, roles)
values ('00000000-0000-4000-8000-0000000c4b10', 'library_idea', 'Örnek kütüphane projesi', '{Örnek rol}');

-- Closed by default (the setting row is created closed; reset here so local data cannot leak in).
update public.founding_settings set forms_open = false;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000c4b01","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$insert into public.idea_submissions (title, problem, audience, current_state, owner_role, time_commitment, kvkk_consent_at, terms_accepted_at)
  values ('Örnek fikir', 'Örnek problem cümlesi.', 'Örnek kitle', 'Örnek durum', 'Örnek rol', 'Haftada 5 saat', now(), now())$$,
  'P0001', 'forms_closed', 'closed forms refuse an idea');
update public.founding_settings set forms_open = true;
select is((select forms_open from public.founding_settings), false, 'a member cannot open the forms');
reset role;
update public.founding_settings set forms_open = true;

set local role authenticated;
select lives_ok($$insert into public.idea_submissions (id, title, problem, audience, current_state, owner_role, time_commitment, kvkk_consent_at, terms_accepted_at, status)
  values ('00000000-0000-4000-8000-0000000c4b20', 'Örnek fikir', 'Örnek problem cümlesi.', 'Örnek kitle', 'Örnek durum', 'Örnek rol', 'Haftada 5 saat', '2000-01-01', '2000-01-01', 'closed')$$,
  'the member sends an idea');
select is((select status::text from public.idea_submissions where id = '00000000-0000-4000-8000-0000000c4b20'), 'new',
  'a member cannot choose the status on insert');
select isnt((select kvkk_consent_at::date from public.idea_submissions where id = '00000000-0000-4000-8000-0000000c4b20'), '2000-01-01'::date,
  'consent time is set by the database');
select throws_ok($$update public.idea_submissions set status = 'projectized' where id = '00000000-0000-4000-8000-0000000c4b20'$$,
  '42501', null, 'a member cannot change the status');
select lives_ok($$insert into public.founder_applications (time_commitment, skills, interested_projects, cv_path, kvkk_consent_at, terms_accepted_at)
  values ('Tam zamanlı', '{Yazılım}', '{00000000-0000-4000-8000-0000000c4b10}', '00000000-0000-4000-8000-0000000c4b01/ozgecmis.pdf', now(), now())$$,
  'the member sends a founder application');
select throws_ok($$insert into public.founder_applications (time_commitment, kvkk_consent_at, terms_accepted_at) values ('Yarı zamanlı', now(), now())$$,
  '23505', null, 'one founder application per member');
select lives_ok($$insert into public.portfolio_items (title, url) values ('Örnek iş', 'https://example.test/is')$$,
  'the member adds a portfolio item');
select throws_ok($$insert into public.portfolio_items (title, url) values ('Örnek', 'javascript:alert(1)')$$,
  '23514', null, 'portfolio links are web addresses');
select throws_ok($$insert into public.idea_submissions (created_by, title, problem, audience, current_state, owner_role, time_commitment, kvkk_consent_at, terms_accepted_at)
  values ('00000000-0000-4000-8000-0000000c4b02', 'Örnek', 'Örnek problem cümlesi.', 'Örnek', 'Örnek', 'Örnek', 'Örnek', now(), now())$$,
  '42501', null, 'a member cannot send in someone else''s name');
select is((select count(*)::int from public.idea_submissions), 1, 'the owner reads their idea');
reset role;

insert into storage.objects (bucket_id, name, owner_id)
values ('cv', '00000000-0000-4000-8000-0000000c4b01/ozgecmis.pdf', '00000000-0000-4000-8000-0000000c4b01');

-- Another member sees nothing.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000c4b02","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*)::int from public.idea_submissions), 0, 'another member sees no idea');
select is((select count(*)::int from public.founder_applications), 0, 'another member sees no founder application');
select is((select count(*)::int from public.portfolio_items), 0, 'another member sees no portfolio');
select is((select count(*)::int from storage.objects where bucket_id = 'cv'), 0, 'another member sees no CV');
update public.idea_submissions set title = 'Değişti' where id = '00000000-0000-4000-8000-0000000c4b20';
reset role;
select is((select title from public.idea_submissions where id = '00000000-0000-4000-8000-0000000c4b20'), 'Örnek fikir',
  'another member cannot change it');

-- Anon sees nothing, except the public library view.
set local role anon;
select throws_ok('select 1 from public.idea_submissions', '42501', null, 'anon cannot read ideas');
select throws_ok('select 1 from public.founder_applications', '42501', null, 'anon cannot read founder applications');
select throws_ok('select 1 from public.pub_library_projects', '42501', null, 'anon cannot read the library table');
select is((select title from public.public_library_projects where id = '00000000-0000-4000-8000-0000000c4b10'),
  'Örnek kütüphane projesi', 'anon reads the library through its view');
select throws_ok($$select public.founding_pull(null)$$, '42501', null, 'anon cannot call the pull');
reset role;

select * from finish();
rollback;
