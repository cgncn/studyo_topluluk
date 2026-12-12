-- Ek bilgi (12/12/2026): questions from the team, answered once by the applicant (tracking code)
-- or by the member behind an idea or founder application; nobody else sees them.
begin;
select plan(10);

insert into auth.users (id, email, aud, role)
values ('00000000-0000-4000-8000-0000000f0001', 'uye@example.test', 'authenticated', 'authenticated'),
       ('00000000-0000-4000-8000-0000000f0002', 'baska@example.test', 'authenticated', 'authenticated');
update public.founding_settings set forms_open = true;
insert into public.idea_submissions (id, created_by, kind, title, problem, kvkk_consent_at, terms_accepted_at)
values ('00000000-0000-4000-8000-0000000f0010', '00000000-0000-4000-8000-0000000f0001', 'idea', 'Örnek fikir', 'Örnek cevap cümlesi.', now(), now());
insert into public.applications (id, type, applicant_name, email, payload, kvkk_consent_at, tracking_code)
values ('00000000-0000-4000-8000-0000000f0020', 'startup', 'Örnek Kişi', 'ornek@example.test', '{}', now(), 'abc123abc123');
insert into public.follow_ups (id, yonetim_id, kind, source_id, questions)
values ('00000000-0000-4000-8000-0000000f0030', '00000000-0000-4000-8000-0000000f0031', 'idea', '00000000-0000-4000-8000-0000000f0010', '{"Örnek soru bir?","Örnek soru iki?"}'),
       ('00000000-0000-4000-8000-0000000f0040', '00000000-0000-4000-8000-0000000f0041', 'application', '00000000-0000-4000-8000-0000000f0020', '{"Örnek soru?"}');

set local role anon;
select throws_ok($$select * from public.follow_ups$$, '42501', null, 'visitors cannot read the table');
select is((select count(*)::int from public.follow_ups_by_code('ABC123ABC123')), 1, 'the tracking code shows the application''s questions');
select is((select count(*)::int from public.follow_ups_by_code('yanlis')), 0, 'a wrong code shows nothing');
select throws_ok($$select public.answer_follow_up('00000000-0000-4000-8000-0000000f0040', '{"Örnek yanıt"}', 'yanlis')$$,
  'P0001', 'follow_up_closed', 'a wrong code cannot answer');
select lives_ok($$select public.answer_follow_up('00000000-0000-4000-8000-0000000f0040', '{" Örnek yanıt "}', 'abc123abc123')$$,
  'the applicant answers with the code');
select throws_ok($$select public.answer_follow_up('00000000-0000-4000-8000-0000000f0040', '{"İkinci yanıt"}', 'abc123abc123')$$,
  'P0001', 'follow_up_closed', 'an answer cannot be changed');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000f0002","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*)::int from public.my_follow_ups()), 0, 'another member does not see the questions');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000f0001","role":"authenticated"}', true);
set local role authenticated;
select is((select about from public.my_follow_ups()), 'Örnek fikir', 'the member sees the questions about their idea');
select throws_ok($$select public.answer_follow_up('00000000-0000-4000-8000-0000000f0030', '{"Yalnız bir yanıt"}')$$,
  'P0001', 'answers_needed', 'every question needs an answer');
reset role;

select is((select answers[1] from public.follow_ups where id = '00000000-0000-4000-8000-0000000f0040'), 'Örnek yanıt', 'answers are stored trimmed');

select * from finish();
rollback;
