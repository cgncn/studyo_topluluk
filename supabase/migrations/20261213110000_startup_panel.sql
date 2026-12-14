-- Task 6.2: the startup panel. Yönetim decides which startups get a panel and which addresses are
-- invited; Yayınla brings both here (startups.panel_enabled and startup_invites). sync-in sends
-- the invitation e-mails. A startup user sees only their own startup, and only while its panel
-- is open: closing the panel shuts them out on their next request.

create table public.startup_invites (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  startup_id uuid not null references public.startups (id) on delete cascade,
  email text not null check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 320),
  invited_at timestamptz,
  last_error text,
  unique (startup_id, email)
);
create index on public.startup_invites (email);

create trigger set_updated_at before update on public.startup_invites
  for each row execute function public.set_updated_at();
alter table public.startup_invites enable row level security;
revoke all on public.startup_invites from anon, authenticated;
grant select on public.startup_invites to authenticated;
create policy "admin or own startup read" on public.startup_invites for select to authenticated
  using ((select private.is_admin()) or startup_id = (select private.current_startup_id()));

-- No invitation for a startup whose panel is closed.
create function private.invite_needs_open_panel() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.startups s where s.id = new.startup_id and s.panel_enabled) then
    raise exception 'panel_closed' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger invite_needs_open_panel before insert or update of startup_id on public.startup_invites
  for each row execute function private.invite_needs_open_panel();

-- A startup user belongs to a startup only while its panel is open.
create or replace function private.current_startup_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select p.startup_id from public.profiles p
  join public.startups s on s.id = p.startup_id and s.panel_enabled
  where p.id = (select auth.uid()) and p.suspended_at is null and p.role = 'startup'
$$;

/**
 * Brings profiles in line with the invitations: an existing member whose address is invited
 * becomes the startup user of that startup; a startup user whose address is no longer invited
 * becomes a member again. Admin accounts are never changed. Returns the invitations that still
 * need an e-mail (no account yet, none sent yet). Called by sync-in with the secret key.
 */
create function public.apply_startup_invites() returns table (invite_id uuid, email text)
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles p
     set role = 'startup', startup_id = i.startup_id
    from public.startup_invites i
    join auth.users u on lower(u.email) = i.email
   where p.id = u.id and p.role = 'member';

  update public.profiles p
     set role = 'member', startup_id = null
    from auth.users u
   where p.id = u.id and p.role = 'startup'
     and not exists (
       select 1 from public.startup_invites i
       where i.email = lower(u.email) and i.startup_id = p.startup_id
     );

  return query
    select i.id, i.email from public.startup_invites i
    join public.startups s on s.id = i.startup_id and s.panel_enabled
    where i.invited_at is null
      and not exists (select 1 from auth.users u where lower(u.email) = i.email);
end;
$$;
revoke all on function public.apply_startup_invites() from public, anon, authenticated;
grant execute on function public.apply_startup_invites() to service_role;

-- A new account (the invited person following the e-mail) starts as that startup's user.
create function private.handle_invited_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  target uuid;
begin
  select i.startup_id into target from public.startup_invites i
  join public.startups s on s.id = i.startup_id and s.panel_enabled
  where i.email = lower(new.email)
  order by i.created_at limit 1;
  if target is not null then
    update public.profiles set role = 'startup', startup_id = target where id = new.id and role = 'member';
  end if;
  return new;
end;
$$;
revoke all on function private.handle_invited_user() from public;
-- Fires after on_auth_user_created (name order), so the profile row exists.
create trigger on_auth_user_invited
  after insert on auth.users
  for each row execute function private.handle_invited_user();
