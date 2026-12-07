-- Task 4B.12: İz duvarı. Framed handprints of founders, published from Yönetim with the
-- founder's written consent. sync-in writes the rows and copies each photo into the public
-- "iz" bucket; nothing else writes here. Only published entries exist on this side, so the
-- bucket can be public: an entry taken off in Yönetim is deleted here with its photo.

create table public.pub_iz_wall (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  founder_name text not null check (length(founder_name) between 1 and 500),
  startup_name text check (length(startup_name) <= 500),
  startup_url text check (startup_url ~* '^https?://[^\s/]+\.[^\s]+$'),
  year smallint check (year between 1900 and 2100),
  -- object in the public "iz" bucket: <yonetim_id>/<photo key>
  photo_path text not null check (photo_path ~ '^[0-9a-f-]{36}/[a-z0-9-]{8,80}\.(jpg|jpeg|png|webp)$'),
  sort integer not null default 0
);
create trigger set_updated_at before update on public.pub_iz_wall
  for each row execute function public.set_updated_at();
alter table public.pub_iz_wall enable row level security;
revoke all on public.pub_iz_wall from anon, authenticated;

create view public.public_iz_wall as
  select yonetim_id as id, founder_name, startup_name, startup_url, year, photo_path, sort, updated_at
  from public.pub_iz_wall;
grant select on public.public_iz_wall to anon, authenticated;

-- Public read (published photos only ever land here); writes only with the secret key.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('iz', 'iz', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
