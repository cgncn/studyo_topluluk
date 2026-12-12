-- Event detail card (12/12/2026): description and seat counts reach anon through the view only.
begin;
select plan(5);

insert into public.pub_events (yonetim_id, title, starts_at, description, capacity, seats_taken)
values ('00000000-0000-4000-8000-0000000e7e01', 'Örnek detay kartı etkinliği', now() + interval '7 days',
        'Örnek açıklama', 110, 72);

select throws_ok($$insert into public.pub_events (yonetim_id, title, capacity)
  values (gen_random_uuid(), 'x', 0)$$, '23514', null, 'capacity is positive');
select throws_ok($$insert into public.pub_events (yonetim_id, title, seats_taken)
  values (gen_random_uuid(), 'x', -1)$$, '23514', null, 'seats_taken is not negative');

set local role anon;
select is((select e.capacity from public.public_events e where title = 'Örnek detay kartı etkinliği'), 110,
  'anon reads the capacity through the view');
select is((select e.seats_taken from public.public_events e where title = 'Örnek detay kartı etkinliği'), 72,
  'anon reads the seats taken through the view');
select is((select e.description from public.public_events e where title = 'Örnek detay kartı etkinliği'),
  'Örnek açıklama', 'anon reads the description through the view');
reset role;

select * from finish();
rollback;
