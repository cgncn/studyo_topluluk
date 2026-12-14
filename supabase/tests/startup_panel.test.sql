-- Task 6.2: startup panel access. Seed: admin a1, startup user b2 (startup A, Stüdyo member),
-- startup user b3 (startup B, independent), member c4.
begin;
select plan(18);

-- ---------------------------------------------------------------- isolation between startups
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.startups), 1::bigint, 'a startup user reads one startup');
select is((select name from public.startups), 'Örnek Girişim A', 'and it is their own');
select is((select count(*) from public.profiles), 1::bigint, 'a startup user reads only their own profile');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b3","role":"authenticated"}', true);
set local role authenticated;
select is((select name from public.startups), 'Örnek Girişim B', 'the other startup user reads only theirs');
select is((select count(*) from public.referrals), 0::bigint, 'and none of startup A''s referrals');
select is((select count(*) from public.startup_progress), 0::bigint, 'and none of startup A''s progress');
reset role;

-- ---------------------------------------------------------------- invitations (written by sync-in)
select set_config('request.jwt.claims', '', true);
insert into public.startup_invites (startup_id, email)
values ('00000000-0000-4000-8000-00000000c001', 'yeni@ornek-girisim-a.example.test'),
       ('00000000-0000-4000-8000-00000000c001', 'uye@example.test');
select throws_ok($$insert into public.startup_invites (startup_id, email)
  values ('00000000-0000-4000-8000-00000000c001', 'Buyuk@Harf.test')$$, '23514', null, 'addresses are stored in lower case');

-- keep the seed startup users by inviting their addresses too
insert into public.startup_invites (startup_id, email)
select p.startup_id, lower(u.email) from public.profiles p join auth.users u on u.id = p.id where p.role = 'startup';

select is((select array_agg(email order by email) from public.apply_startup_invites()),
  array['yeni@ornek-girisim-a.example.test'], 'only an address without an account needs an e-mail');
select is((select role::text || '|' || startup_id::text from public.profiles where id = '00000000-0000-4000-8000-0000000000c4'),
  'startup|00000000-0000-4000-8000-00000000c001', 'an invited existing member becomes the startup user');

-- the invited person signs up through the e-mail (the auth server has no user claims)
select set_config('request.jwt.claims', '', true);
insert into auth.users (id, email, aud, role) values
  ('00000000-0000-4000-8000-0000000062a1', 'yeni@ornek-girisim-a.example.test', 'authenticated', 'authenticated');
select is((select role::text from public.profiles where id = '00000000-0000-4000-8000-0000000062a1'), 'startup',
  'a new account from an invitation starts as the startup user');

-- taking the address off the list makes them a member again
delete from public.startup_invites where email = 'uye@example.test';
select count(*) from public.apply_startup_invites();
select is((select role::text from public.profiles where id = '00000000-0000-4000-8000-0000000000c4'), 'member',
  'a removed address goes back to member');
select is((select role::text from public.profiles where id = '00000000-0000-4000-8000-0000000000a1'), 'admin',
  'admins are never changed');

-- ---------------------------------------------------------------- closing a panel
update public.startups set panel_enabled = false where id = '00000000-0000-4000-8000-00000000c002';
select throws_ok($$insert into public.startup_invites (startup_id, email)
  values ('00000000-0000-4000-8000-00000000c002', 'kapali@example.test')$$, '23514', 'panel_closed',
  'no invitation for a startup whose panel is closed');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b3","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.startups), 0::bigint, 'after closing, the startup user reads nothing');
select is((select count(*) from public.startup_invites), 0::bigint, 'and no invitations');
reset role;

-- ---------------------------------------------------------------- outsiders
set local role anon;
select throws_ok('select 1 from public.startup_invites', '42501', null, 'visitors cannot read invitations');
reset role;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$insert into public.startup_invites (startup_id, email)
  values ('00000000-0000-4000-8000-00000000c001', 'baska@example.test')$$, '42501', null, 'a startup user cannot invite');
select throws_ok($$select * from public.apply_startup_invites()$$, '42501', null, 'nor run the invitation step');
reset role;

select * from finish();
rollback;
