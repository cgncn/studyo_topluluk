-- RLS tests for the Topluluk core tables and public views (task 2.2).
-- Seed users: admin a1, startup b2 (startup A) and b3 (startup B), members c4 (public profile) and c5.
begin;
select plan(48);

select ok(
  not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity),
  'RLS is enabled on every public table');

-- A fresh signup becomes a member.
insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new)
values ('00000000-0000-0000-0000-000000000000', '00000000-0000-4000-8000-0000000000d6', 'authenticated', 'authenticated',
  'yeni@example.test', now(), '{}', '{"full_name":"Örnek Yeni Üye"}', now(), now(), '', '', '', '');
select is((select role::text from public.profiles where id = '00000000-0000-4000-8000-0000000000d6'), 'member',
  'signup trigger creates a member profile');

-- ---------------------------------------------------------------- anon
set local role anon;
select lives_ok('select * from public.public_startups', 'anon reads public_startups');
select lives_ok('select * from public.public_events', 'anon reads public_events');
select lives_ok('select * from public.public_projects', 'anon reads public_projects');
select lives_ok('select * from public.public_counters', 'anon reads public_counters');
select is((select count(*) from public.public_startups), 2::bigint, 'public_startups lists the pub_startups rows');
select throws_ok(format('select 1 from public.%I', t), '42501', null, 'anon cannot read table ' || t)
from unnest(array[
  'profiles', 'startups', 'applications', 'pub_projects', 'pub_events', 'pub_news', 'pub_startups',
  'pub_investment_totals', 'pub_investments'
]) as t;
select throws_ok($$insert into public.pub_news (yonetim_id, title, slug) values (gen_random_uuid(), 'x', 'x')$$,
  '42501', null, 'anon cannot write pub_ tables');
-- Applications: anyone submits with consent, nobody but admin reads.
select lives_ok($$insert into public.applications (type, applicant_name, email, kvkk_consent_at)
  values ('startup', 'Örnek', 'a@example.test', now())$$, 'anon submits an application with consent');
select throws_ok($$insert into public.applications (type, applicant_name, email) values ('startup', 'Örnek', 'a@example.test')$$,
  '42501', null, 'anon cannot submit without consent');
select throws_ok($$insert into public.applications (type, status, kvkk_consent_at) values ('startup', 'accepted', now())$$,
  '42501', null, 'anon cannot submit an already accepted application');
reset role;

-- The public views expose only the allowed columns.
select is(
  (select array_agg(column_name::text order by ordinal_position) from information_schema.columns
    where table_schema = 'public' and table_name = 'public_startups'),
  array['name', 'sector', 'address', 'lat', 'lng', 'website', 'contact_email', 'studio_member', 'updated_at', 'id',
    'slug', 'tagline', 'description', 'stage', 'social_urls', 'looking_for_roles', 'team', 'activities'],
  'public_startups exposes only the allowed fields');
select is((select value from public.public_counters where metric = 'members'), (select count(*) from public.profiles),
  'member counter equals the number of profiles');

-- ---------------------------------------------------------------- member
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000c4","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.profiles), 1::bigint, 'member reads only their own profile');
select lives_ok($$update public.profiles set bio = 'Örnek biyografi' where id = '00000000-0000-4000-8000-0000000000c4'$$,
  'member edits their own profile');
select is((select bio from public.profiles where id = '00000000-0000-4000-8000-0000000000c4'), 'Örnek biyografi', 'edit took effect');
with u as (update public.profiles set bio = 'başkası' where id = '00000000-0000-4000-8000-0000000000c5' returning 1)
select is((select count(*) from u), 0::bigint, 'member cannot edit another profile');
select throws_ok($$update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-0000000000c4'$$,
  '42501', null, 'member cannot change their own role');
select throws_ok($$update public.profiles set suspended_at = null, startup_id = '00000000-0000-4000-8000-00000000c001'
  where id = '00000000-0000-4000-8000-0000000000c4'$$, '42501', null, 'member cannot attach themselves to a startup');
select throws_ok($$insert into public.profiles (id) values (gen_random_uuid())$$, '42501', null, 'nobody inserts profiles');
select is((select count(*) from public.startups), 0::bigint, 'member reads no startups');
select is((select count(*) from public.applications), 0::bigint, 'member reads no applications');
select throws_ok($$insert into public.pub_projects (yonetim_id, name) values (gen_random_uuid(), 'x')$$, '42501', null,
  'member cannot write pub_ tables');
select throws_ok($$insert into public.startups (yonetim_org_id, name) values (gen_random_uuid(), 'x')$$, '42501', null,
  'member cannot write startups');
select lives_ok('select * from public.public_counters', 'member reads public views');
reset role;

-- ---------------------------------------------------------------- startup
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select is((select name from public.startups), 'Örnek Girişim A', 'startup user reads only their own startup');
select is((select count(*) from public.startups), 1::bigint, 'startup user does not see another startup');
select throws_ok($$update public.profiles set startup_id = '00000000-0000-4000-8000-00000000c002'
  where id = '00000000-0000-4000-8000-0000000000b2'$$, '42501', null, 'startup user cannot switch startups');
select throws_ok($$update public.startups set name = 'x'$$, '42501', null, 'startup user cannot edit the startup record');
reset role;

-- ---------------------------------------------------------------- admin
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000a1","role":"authenticated"}', true);
set local role authenticated;
select ok((select count(*) from public.profiles) >= 6, 'admin reads all profiles');
select is((select count(*) from public.startups), 2::bigint, 'admin reads all startups');
select ok((select count(*) from public.applications) >= 1, 'admin reads applications');
with u as (update public.profiles set role = 'startup', startup_id = '00000000-0000-4000-8000-00000000c002'
  where id = '00000000-0000-4000-8000-0000000000c5' returning 1)
select is((select count(*) from u), 1::bigint, 'admin changes role and startup');
with u as (update public.profiles set suspended_at = now() where id = '00000000-0000-4000-8000-0000000000c5' returning 1)
select is((select count(*) from u), 1::bigint, 'admin suspends a user');
with u as (update public.applications set status = 'in_review' returning 1)
select ok((select count(*) from u) >= 1, 'admin updates application status');
select throws_ok($$insert into public.pub_news (yonetim_id, title, slug) values (gen_random_uuid(), 'x', 'x')$$,
  '42501', null, 'not even admin writes pub_ tables');
select throws_ok($$delete from public.profiles$$, '42501', null, 'profiles cannot be deleted through the API');
reset role;

-- ---------------------------------------------------------------- suspended
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000c5","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.startups), 0::bigint, 'a suspended startup user loses startup access');
reset role;

-- ---------------------------------------------------------------- service role (sync-in) can write pub_ tables
set local role service_role;
select lives_ok($$insert into public.pub_news (yonetim_id, title, slug) values (gen_random_uuid(), 'Örnek', 'ornek-2')$$,
  'service role writes pub_ tables');
reset role;

select * from finish();
rollback;
