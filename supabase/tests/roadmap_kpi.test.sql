-- Tasks 6.3 and 6.4: roadmap, KPIs, achievements and referral answers. Seed: admin a1, startup
-- user b2 (startup A c001, Stüdyo member, owns referral d0001), startup user b3 (startup B c002).
begin;
select plan(28);

select is((select count(*) from public.startup_milestones where startup_id = '00000000-0000-4000-8000-00000000c001' and source = 'template'),
  5::bigint, 'a Stüdyo member has the five template milestones');
select is((select count(*) from public.startup_milestones where startup_id = '00000000-0000-4000-8000-00000000c002'),
  0::bigint, 'an independent startup starts empty');

-- ---------------------------------------------------------------- startup A writes its own
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b2","role":"authenticated"}', true);
set local role authenticated;
select lives_ok($$insert into public.startup_milestones (id, startup_id, title, due_date)
  values ('00000000-0000-4000-8000-0000000063a1', '00000000-0000-4000-8000-00000000c001', 'Örnek adım', current_date - 3)$$,
  'a startup adds a milestone');
select throws_ok($$insert into public.startup_milestones (startup_id, title, source)
  values ('00000000-0000-4000-8000-00000000c001', 'Örnek', 'template')$$, '42501', null, 'but cannot fake its origin');
select throws_ok($$update public.startup_milestones set source = 'custom' where source = 'template'$$, '42501', null,
  'nor change it later');
select throws_ok($$insert into public.startup_milestones (startup_id, title)
  values ('00000000-0000-4000-8000-00000000c002', 'Başkasına')$$, '42501', null, 'nor write for another startup');
select is(public.add_milestone_template('00000000-0000-4000-8000-00000000c001'), 0, 'the template is added only once');
select lives_ok($$insert into public.kpi_measurements (startup_id, kpi_id, period, value)
  select '00000000-0000-4000-8000-00000000c001', id, date_trunc('month', current_date)::date, 1250 from public.kpi_definitions where name = 'Gelir'$$,
  'a startup enters a monthly value');
select throws_ok($$insert into public.kpi_measurements (startup_id, kpi_id, period, value)
  select '00000000-0000-4000-8000-00000000c001', id, (date_trunc('month', current_date) + interval '1 month')::date, 1 from public.kpi_definitions where name = 'Gelir'$$,
  '23514', 'future_period', 'not for a future month');
select throws_ok($$insert into public.kpi_measurements (startup_id, kpi_id, period, value)
  select '00000000-0000-4000-8000-00000000c001', id, '2026-12-15', 1 from public.kpi_definitions where name = 'Gelir'$$,
  '23514', null, 'a period is the first day of a month');
select lives_ok($$insert into public.kpi_definitions (id, startup_id, name) values ('00000000-0000-4000-8000-0000000063b1', '00000000-0000-4000-8000-00000000c001', 'Örnek özel KPI')$$,
  'a startup adds its own KPI');
select throws_ok($$insert into public.kpi_definitions (name) values ('Ortak')$$, '42501', null, 'but not a common one');
select lives_ok($$insert into public.achievements (id, startup_id, title) values ('00000000-0000-4000-8000-0000000063c1', '00000000-0000-4000-8000-00000000c001', 'Örnek başarı')$$,
  'a startup records an achievement');
select throws_ok($$update public.referrals set status = 'kazandık'$$, '23514', null, 'the referral status is one of five');
select lives_ok($$update public.referrals set status = 'will_apply'$$, 'the startup answers "başvuracağız"');
select is((select response::text from public.referrals), 'interested', 'the old answer follows');
select is((select source from public.startup_milestones where referral_id is not null), 'referral',
  'the opportunity is on the roadmap');
update public.referrals set status = 'accepted';
select is((select startup_approved from public.achievements where referral_id is not null), false,
  '"kabul" drafts an achievement that is not on the site yet');
reset role;

select is((select overdue_step_count from public.startup_progress where startup_id = '00000000-0000-4000-8000-00000000c001'), 1,
  'the overdue step is counted for Yönetim');
select ok((select last_kpi_entry_at is not null from public.startup_progress where startup_id = '00000000-0000-4000-8000-00000000c001'),
  'the last KPI entry is known');

-- ---------------------------------------------------------------- startup B sees none of it
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000000b3","role":"authenticated"}', true);
set local role authenticated;
select is((select count(*) from public.startup_milestones), 0::bigint, 'another startup reads no milestones');
select is((select count(*) from public.kpi_measurements), 0::bigint, 'no KPI values');
select is((select count(*) from public.achievements), 0::bigint, 'no achievements');
select is((select count(*) from public.kpi_definitions where startup_id is not null), 0::bigint, 'no private KPIs');
with u as (update public.achievements set startup_approved = true returning 1)
select is((select count(*) from u), 0::bigint, 'and cannot approve them');
reset role;

-- ---------------------------------------------------------------- the site
select is((select count(*) from public.public_achievements), 0::bigint, 'nothing unapproved on the site');
update public.achievements set startup_approved = true where id = '00000000-0000-4000-8000-0000000063c1';
select is((select startup_slug from public.public_achievements), 'ornek-girisim-a', 'an approved one is on the site');
set local role anon;
select throws_ok('select 1 from public.achievements', '42501', null, 'visitors read only the view');
reset role;

select * from finish();
rollback;
