-- Task 6.1: applications that point at a map listing carry its Yönetim id; a forged id is dropped.
begin;
select plan(4);

insert into public.pub_startups (id, yonetim_org_id, name, website, contact_email)
values ('00000000-0000-4000-8000-0000000b6110', '00000000-0000-4000-8000-0000000b6111', 'Örnek Firma', 'https://ornek61.test', 'iletisim@ornek61.test');

set local role anon;
select public.submit_application('startup', 'Örnek Kişi', 'kisi@example.test',
  '{"startup_name":"Örnek Firma","listing_id":"00000000-0000-4000-8000-0000000b6110"}', true);
select public.submit_application('startup', 'Örnek Kişi', 'kisi2@example.test',
  '{"startup_name":"Sahte","yonetim_org_id":"00000000-0000-4000-8000-0000000b6199"}', true);
select public.submit_application('map_listing', 'Örnek Kişi', 'kisi3@example.test',
  '{"action":"add","startup_name":"Yeni","sector":"Yazılım","address":"Eskişehir"}', true);
reset role;

select is((select payload->>'yonetim_org_id' from public.applications where email = 'kisi@example.test'),
  '00000000-0000-4000-8000-0000000b6111', 'the listing''s Yönetim id is added');
select is((select payload ? 'yonetim_org_id' from public.applications where email = 'kisi2@example.test'),
  false, 'an id sent by the visitor is dropped');
select is((select payload ? 'yonetim_org_id' from public.applications where email = 'kisi3@example.test'),
  false, 'a new listing has no Yönetim id');
select is((select payload->>'startup_name' from public.applications where email = 'kisi@example.test'),
  'Örnek Firma', 'the rest of the payload stays');

select * from finish();
rollback;
