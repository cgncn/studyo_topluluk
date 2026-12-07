-- Task 4.4: the map page links "Bilgimi güncelle" and "Kaydımı kaldır" to one listing, so the
-- public view needs a stable key. pub_startups.id survives re-syncs (sync-in upserts by
-- yonetim_org_id). The column is appended, so existing readers keep working.
create or replace view public.public_startups as
  select name, sector, address, lat, lng, website, contact_email, studio_member, updated_at, id
  from public.pub_startups;
