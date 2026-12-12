-- Task 4B.12: the iz wall is public only through its view; nobody but the secret key writes the
-- table or the bucket.
begin;
select plan(10);

insert into public.pub_iz_wall (yonetim_id, founder_name, startup_name, year, photo_path)
values ('00000000-0000-4000-8000-0000000c4c01', 'Örnek Girişimci', 'Örnek Girişim', 2026,
        '00000000-0000-4000-8000-0000000c4c01/0f8b6a2e-1c3d-4e5f-8a9b-0c1d2e3f4a5b.jpg');

select throws_ok($$insert into public.pub_iz_wall (yonetim_id, founder_name, photo_path)
  values (gen_random_uuid(), 'Örnek', '../../etc/passwd')$$, '23514', null, 'photo paths stay in their folder');

set local role anon;
select is((select founder_name from public.public_iz_wall where id = '00000000-0000-4000-8000-0000000c4c01'),
  'Örnek Girişimci', 'anon reads the wall through its view');
select throws_ok('select 1 from public.pub_iz_wall', '42501', null, 'anon cannot read the table');
select throws_ok($$insert into public.pub_iz_wall (yonetim_id, founder_name, photo_path)
  values (gen_random_uuid(), 'Örnek', '00000000-0000-4000-8000-0000000c4c02/abcdefgh.jpg')$$,
  '42501', null, 'anon cannot write the table');
reset role;

select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-0000000c4c09","role":"authenticated"}', true);
set local role authenticated;
select throws_ok($$update public.pub_iz_wall set founder_name = 'Değişti'$$, '42501', null,
  'a member cannot change the table');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('iz', 'x/abcdefgh.jpg')$$,
  '42501', null, 'a member cannot upload to the iz bucket');
reset role;

select throws_ok($$update public.pub_iz_wall set milestones = '{"a": 1}'$$, '23514', null,
  'milestones are a list');
set local role anon;
select is((select sector from public.public_iz_wall where id = '00000000-0000-4000-8000-0000000c4c01'),
  null, 'anon reads the story fields through the view');
reset role;

select is((select public from storage.buckets where id = 'iz'), true, 'the iz bucket is public');
select is((select allowed_mime_types from storage.buckets where id = 'iz'),
  array['image/jpeg', 'image/png', 'image/webp'], 'the iz bucket takes images only');

select * from finish();
rollback;
