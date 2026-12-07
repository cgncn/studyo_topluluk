-- public_news (task 4.1): anon reads only published news, never the table.
begin;
select plan(4);

insert into public.pub_news (yonetim_id, title, slug, body_markdown, published_at) values
  (gen_random_uuid(), 'Örnek yayında', 'ornek-yayinda', 'Örnek', now() - interval '1 day'),
  (gen_random_uuid(), 'Örnek ileri tarihli', 'ornek-ileri', 'Örnek', now() + interval '1 day'),
  (gen_random_uuid(), 'Örnek taslak', 'ornek-taslak', 'Örnek', null);

set local role anon;
select lives_ok('select * from public.public_news', 'anon reads public_news');
select results_eq('select slug from public.public_news where slug in ($$ornek-yayinda$$, $$ornek-ileri$$, $$ornek-taslak$$)',
  $$values ('ornek-yayinda')$$, 'only news whose date has come is listed');
select throws_ok('select * from public.pub_news', '42501', null, 'anon cannot read pub_news');
reset role;

select is((select count(*)::int from information_schema.columns
  where table_schema = 'public' and table_name = 'public_news' and column_name in ('yonetim_id', 'created_by')),
  0, 'internal columns are not exposed');

select * from finish();
rollback;
