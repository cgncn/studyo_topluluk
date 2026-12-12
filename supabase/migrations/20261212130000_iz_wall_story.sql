-- İz duvarı story cards (Çağan, 12/12/2026): each glass card shows the venture's sector under its
-- name and opens to the venture's story and key milestones. Yönetim sends these fields with the
-- entry (founder's written consent covers the card); sync-in writes them, nothing else does.

alter table public.pub_iz_wall
  add column sector text check (length(sector) <= 500),
  add column story text check (length(story) <= 8000),
  -- [{"date": "YYYY-MM-DD", "title": "..."}], at most 20, checked by the sync contract
  add column milestones jsonb not null default '[]'::jsonb
    check (jsonb_typeof(milestones) = 'array' and jsonb_array_length(milestones) <= 20);

-- New columns go at the end so the view can be replaced in place.
create or replace view public.public_iz_wall as
  select yonetim_id as id, founder_name, startup_name, startup_url, year, photo_path, sort, updated_at,
         sector, story, milestones
  from public.pub_iz_wall;
grant select on public.public_iz_wall to anon, authenticated;
