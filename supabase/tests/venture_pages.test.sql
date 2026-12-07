-- Task 4B.10: venture page fields reach the public view; nothing about valuation, rounds or
-- shares exists; anon still cannot write.
begin;
select plan(5);

insert into public.pub_startups (yonetim_org_id, name, slug, tagline, stage, team, activities)
values ('00000000-0000-4000-8000-00000000c101', 'Örnek Sayfa Girişimi', 'ornek-sayfa', 'Örnek tanım.', 'building',
        '[{"name": "Örnek Kişi", "role": "Kurucu", "linkedin_url": null}]',
        '[{"date": "2026-11-01", "kind": "event", "title": "Örnek", "link_url": null}]');

set local role anon;
select is((select row(slug, tagline, stage, team->0->>'name')::text from public.public_startups
  where slug = 'ornek-sayfa'), '(ornek-sayfa,"Örnek tanım.",building,"Örnek Kişi")',
  'anon reads the page fields through the view');
select is((select count(*)::int from information_schema.columns
  where table_schema = 'public' and table_name = 'public_startups'
    and column_name ~ '(valuation|round|equity|share|investor)'), 0,
  'the view has no valuation, round or share column');
select throws_ok($$insert into public.pub_startups (yonetim_org_id, name) values (gen_random_uuid(), 'X')$$,
  '42501', null, 'anon cannot write listings');
reset role;

select throws_ok($$update public.pub_startups set slug = 'Bozuk Slug' where slug = 'ornek-sayfa'$$,
  '23514', null, 'slugs are URL-safe');
select throws_ok($$update public.pub_startups set stage = 'unicorn' where slug = 'ornek-sayfa'$$,
  '23514', null, 'stage is one of the five');

select * from finish();
rollback;
