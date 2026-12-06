-- RLS tests for referrals and startup_progress (task 2.4).
-- Seed: admin a1, startup b2 (startup A, owns the seed referral), startup b3 (startup B), member c4.
begin;
select plan(16);

select ok(
  not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity),
  'RLS is enabled on every public table');

set local role anon;
select throws_ok('select 1 from public.referrals', '42501', null, 'anon cannot read referrals');
select throws_ok('select 1 from public.startup_progress', '42501', null, 'anon cannot read startup_progress');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000c4","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.referrals), 0::bigint, 'member reads no referrals');
select is((select count(*) from public.startup_progress), 0::bigint, 'member reads no startup_progress');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.referrals), 1::bigint, 'startup reads its own referral');
select is((select count(*) from public.startup_progress), 1::bigint, 'startup reads its own progress');
select lives_ok($$update public.referrals set response = 'interested', responded_at = now()$$, 'startup answers its referral');
select throws_ok($$update public.referrals set title = 'değişti'$$, '42501', null, 'startup cannot edit other referral columns');
select throws_ok($$update public.startup_progress set overdue_step_count = 0$$, '42501', null, 'startup cannot write progress');
select throws_ok($$insert into public.referrals (yonetim_id, startup_id, title)
  values (gen_random_uuid(), '00000000-0000-4000-8000-00000000c001', 'x')$$, '42501', null, 'startup cannot create referrals');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b3","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.referrals), 0::bigint, 'another startup reads nothing');
with u as (update public.referrals set response = 'declined' returning 1)
select is((select count(*) from u), 0::bigint, 'another startup cannot answer it');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.referrals), 1::bigint, 'admin reads referrals');
select is((select count(*) from public.startup_progress), 1::bigint, 'admin reads startup_progress');
select throws_ok($$delete from public.referrals$$, '42501', null, 'admin cannot delete through the API');
reset role;

select * from finish();
rollback;
