-- Task 6.1: a map request or a startup application that points at a map listing carries the
-- listing's Yönetim id, so the panel can apply the decision to the right organisation record.
-- listing_id is the id of the row in pub_startups; nothing else of the listing is copied.
create function private.application_org_link() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  org uuid;
begin
  if new.payload ? 'listing_id' then
    select s.yonetim_org_id into org from public.pub_startups s
    where s.id::text = new.payload->>'listing_id';
  end if;
  new.payload := (new.payload - 'yonetim_org_id')
    || case when org is null then '{}'::jsonb else jsonb_build_object('yonetim_org_id', org) end;
  return new;
end;
$$;
revoke all on function private.application_org_link() from public;

-- Runs after map_listing_add_only (triggers fire in name order).
create trigger zz_application_org_link before insert on public.applications
  for each row execute function private.application_org_link();
