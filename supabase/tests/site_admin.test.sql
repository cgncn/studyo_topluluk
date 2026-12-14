-- Task 6.8: member actions need an admin with a second factor; the audit log keeps no personal
-- values. Seed: admin a1, startup users b2 (startup A) and b3 (startup B), members otherwise.
begin;
select plan(14);

create temp table ids as select id from auth.users where id not in (
  '00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000b2',
  '00000000-0000-4000-8000-0000000000b3') limit 1;
grant select on ids to authenticated;

-- admin without MFA
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","aal":"aal1"}', true);
set local role authenticated;
select throws_ok($$ select * from public.admin_members() $$, '42501', 'mfa_required',
  'the member list needs aal2');
select is((select count(*) from public.audit_log), 0::bigint, 'the audit log is hidden without aal2');
select ok((select count(*) from public.admin_startups()) > 0, 'the startup overview needs only admin');

-- admin with MFA
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated","aal":"aal2"}', true);
select ok((select count(*) from public.admin_members()) >= 3, 'aal2 admin lists members with e-mail');
select is((select count(*) from public.admin_members('hiç-eşleşmeyen-arama')), 0::bigint, 'search filters');
select throws_ok($$ select public.admin_set_role('00000000-0000-4000-8000-0000000000a1', 'member') $$,
  'P0001', 'own_role', 'an admin cannot change their own role');
select throws_ok($$ select public.admin_set_role((select id from ids), 'startup') $$,
  'P0001', 'startup_role_by_invite', 'startup roles come only from invitations');
select lives_ok($$ select public.admin_set_suspended((select id from ids), true) $$, 'suspend a member');
select is((select changes -> 'suspended_at' ->> 'old' from public.audit_log
            where table_name = 'profiles' order by id desc limit 1), null,
  'the audit log keeps the suspension change');
select ok((select not (changes ? 'full_name') from public.audit_log order by id desc limit 1),
  'and no personal values');
select throws_ok($$ select public.admin_delete_member((select id from ids), 'evet') $$,
  'P0001', 'confirm_required', 'deletion needs the typed confirmation');
select lives_ok($$ select public.admin_delete_member((select id from ids), 'SİL') $$, 'KVKK deletion');
reset role;
select is((select count(*) from auth.users where id = (select id from ids)), 0::bigint, 'the account is gone');

-- a startup user
select set_config('request.jwt.claims',
  '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated","aal":"aal2"}', true);
set local role authenticated;
select throws_ok($$ select * from public.admin_startups() $$, '42501', 'admin_only',
  'startup users do not see the overview');

select * from finish();
rollback;
