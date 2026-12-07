-- Task 4.3: application form RPCs, rate limit, status lookup.
begin;
select plan(13);

set local role anon;
select throws_ok($$select public.submit_application('startup', 'Örnek Kişi', 'a@example.test', '{}', false)$$,
  'P0001', 'consent_required', 'consent is required');
select throws_ok($$select public.submit_application('startup', 'Örnek Kişi', 'yanlis', '{}', true)$$,
  'P0001', 'invalid_email', 'a bad e-mail is rejected');
select throws_ok($$select public.submit_application('independent_startup', 'Örnek Kişi', 'a@example.test', '{}', true)$$,
  'P0001', 'type_not_open', 'independent startup form is not open yet');

select ok(length(public.submit_application('startup', 'Örnek Kişi', 'Limit@Example.test', '{"girisim":"Örnek"}', true)) = 12,
  'a valid application returns a tracking code');
select lives_ok($$select public.submit_application('startup', 'Örnek Kişi', 'limit@example.test', '{}', true)$$, 'second of the day');
select lives_ok($$select public.submit_application('startup', 'Örnek Kişi', 'limit@example.test', '{}', true)$$, 'third of the day');
select throws_ok($$select public.submit_application('startup', 'Örnek Kişi', 'LIMIT@example.test', '{}', true)$$,
  'P0001', 'rate_limited', 'the fourth application of the day from the same address is refused');
select throws_ok($$insert into public.applications (type, applicant_name, email, kvkk_consent_at) values ('startup', 'x', 'limit@example.test', now())$$,
  'P0001', 'rate_limited', 'the limit also holds for a direct insert');
reset role;

select is((select count(*)::int from public.applications where email = 'limit@example.test'), 3, 'three stored');

set local role anon;
select is(public.submit_application('startup', 'Bot', 'bot@example.test', '{}', true, 'http://spam.test') is not null, true,
  'a filled honeypot still answers with a code');
reset role;
select is((select count(*)::int from public.applications where email = 'bot@example.test'), 0, 'but stores nothing');

select set_config('test.code', (select tracking_code from public.applications where email = 'limit@example.test' limit 1), true);
set local role anon;
select is(public.application_status_by_code(current_setting('test.code')), 'new', 'status lookup by code returns the status');
select is(public.application_status_by_code('000000000000'), null, 'an unknown code returns nothing');
reset role;

select * from finish();
rollback;
