-- Task 4B.10: venture pages. Yonetim's Yayınla now sends the page fields with each listing;
-- sync-in writes them as they come. Team holds only members whose site consent is recorded in
-- Yonetim (name, role, LinkedIn). No valuation, round or share field.

alter table public.pub_startups
  add column slug text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  add column tagline text,
  add column description text,
  add column stage text check (stage in ('research', 'validation', 'building', 'launched', 'scaling')),
  add column social_urls text[] not null default '{}',
  add column looking_for_roles text[] not null default '{}',
  add column team jsonb not null default '[]' check (jsonb_typeof(team) = 'array'),
  add column activities jsonb not null default '[]' check (jsonb_typeof(activities) = 'array');

-- Columns are appended so existing readers keep working.
create or replace view public.public_startups as
  select name, sector, address, lat, lng, website, contact_email, studio_member, updated_at, id,
         slug, tagline, description, stage, social_urls, looking_for_roles, team, activities
  from public.pub_startups;
