-- Event detail card (12/12/2026): each event gets a description and a seat count, so the site can
-- show its own page with "72/110" and the "Son X" badge. seats_taken is entered by the admin in
-- Yönetim until a ticket system exists (Çağan 12/12/2026: ticketing comes later).
alter table public.pub_events
  add column description text check (char_length(description) <= 5000),
  add column capacity integer check (capacity > 0),
  add column seats_taken integer check (seats_taken >= 0);

-- New columns go at the end so the view can be replaced in place.
create or replace view public.public_events as
  select id, type, title, starts_at, ends_at, venue, participant_count, updated_at,
    description, capacity, seats_taken
  from public.pub_events;
