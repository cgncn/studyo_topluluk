begin;
select plan(4);

insert into public.pub_startups (yonetim_org_id, name, sector, lat, lng, studio_member)
values ('00000000-0000-4000-8000-00000000c001', 'Örnek Harita Girişimi', 'Yazılım', 39.77, 30.52, true);

set local role anon;
select is(
  (select count(*)::int from public.public_startups where name = 'Örnek Harita Girişimi'), 1,
  'anon reads the listing through the view');
select isnt(
  (select id from public.public_startups where name = 'Örnek Harita Girişimi'), null,
  'the view exposes a stable id');
select throws_ok(
  'select yonetim_org_id from public.public_startups', '42703', null,
  'the Yönetim key is not exposed');
select throws_ok(
  'select * from public.pub_startups', '42501', null,
  'anon cannot read the table itself');

select * from finish();
rollback;
