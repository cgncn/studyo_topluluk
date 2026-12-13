-- Task 6.3: KPI reminder on the 1st, milestone reminders 7 and 1 days before; sent ones never again.
-- Seed: startup users b2 (startup A) and b3 (startup B), both panels open.
begin;
select plan(6);

insert into public.startup_milestones (startup_id, title, due_date)
values ('00000000-0000-4000-8000-00000000c001', 'Örnek adım', '2027-02-08'),
       ('00000000-0000-4000-8000-00000000c001', 'Bitmiş adım', '2027-02-08');
update public.startup_milestones set done_at = now() where title = 'Bitmiş adım';

select is((select count(*) from public.panel_reminders_due('2027-02-01') where kind = 'kpi'), 2::bigint,
  'every startup user is reminded of the KPIs on the 1st');
select is((select count(*) from public.panel_reminders_due('2027-02-02') where kind = 'kpi'), 0::bigint,
  'not on other days');
select is((select title from public.panel_reminders_due('2027-02-01') where kind = 'milestone'), 'Örnek adım',
  'an open milestone 7 days ahead, not a done one');
select is((select count(*) from public.panel_reminders_due('2027-02-07') where kind = 'milestone'), 1::bigint,
  'and again the day before');

insert into public.panel_reminder_log (key, email, kind, status)
select key, email, kind, 'sent' from public.panel_reminders_due('2027-02-01');
select is((select count(*) from public.panel_reminders_due('2027-02-01')), 0::bigint, 'a sent reminder is not repeated');

update public.startups set panel_enabled = false where id = '00000000-0000-4000-8000-00000000c002';
select is((select count(*) from public.panel_reminders_due('2027-03-01')), 1::bigint, 'a closed panel gets no reminders');

select * from finish();
rollback;
