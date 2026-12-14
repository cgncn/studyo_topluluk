-- Task 6.8: site management in the panel app. Admin actions on members (role, suspension, KVKK
-- deletion) and the audit log need a second factor (aal2); reading the panel data keeps the
-- existing admin rules. The audit log keeps who changed what, and values only for a short list
-- of non-personal columns.

create function private.is_admin_aal2() returns boolean
language sql stable security definer set search_path = '' as $$
  select (select private.is_admin())
     and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
$$;
revoke all on function private.is_admin_aal2() from public, anon;
grant execute on function private.is_admin_aal2() to authenticated;

-- ---------------------------------------------------------------- audit log
create table public.audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  actor uuid,
  table_name text not null,
  row_id text,
  action text not null check (action in ('insert', 'update', 'delete')),
  columns text[] not null default '{}',
  -- Only whitelisted, non-personal values (role, status flags); never names, e-mails or texts.
  changes jsonb not null default '{}'
);
create index audit_log_created_idx on public.audit_log (created_at desc);
alter table public.audit_log enable row level security;
revoke all on public.audit_log from anon, authenticated;
grant select on public.audit_log to authenticated;
create policy "admin aal2 read" on public.audit_log for select to authenticated
  using ((select private.is_admin_aal2()));

create function private.audit_row() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_old jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_new jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_keep constant text[] := array['role', 'startup_id', 'suspended_at', 'status', 'panel_enabled',
                                  'membership', 'startup_approved', 'archived', 'sort'];
  v_cols text[];
  v_changes jsonb := '{}';
  k text;
begin
  select coalesce(array_agg(key order by key), '{}') into v_cols
  from jsonb_object_keys(coalesce(v_new, v_old)) key
  where key not in ('updated_at', 'created_at')
    and (tg_op <> 'UPDATE' or v_new -> key is distinct from v_old -> key);
  if tg_op = 'UPDATE' and cardinality(v_cols) = 0 then
    return null;
  end if;
  foreach k in array v_cols loop
    if k = any (v_keep) then
      v_changes := v_changes || jsonb_build_object(k, jsonb_build_object(
        'old', case when v_old is null then null else v_old -> k end,
        'new', case when v_new is null then null else v_new -> k end));
    end if;
  end loop;
  insert into public.audit_log (actor, table_name, row_id, action, columns, changes)
  values ((select auth.uid()), tg_table_name, coalesce(v_new, v_old) ->> 'id', lower(tg_op),
          v_cols, v_changes);
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'startups', 'startup_invites', 'milestone_templates',
                           'kpi_definitions', 'achievements'] loop
    execute format('create trigger zz_audit after insert or update or delete on public.%I
                    for each row execute function private.audit_row()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------- members
create function public.admin_members(p_search text default null, p_limit int default 50)
returns table (id uuid, full_name text, email text, role public.user_role, startup_id uuid,
               startup_name text, suspended_at timestamptz, created_at timestamptz,
               last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (select private.is_admin_aal2()) then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
  return query
    select p.id, p.full_name, u.email::text, p.role, p.startup_id, s.name, p.suspended_at,
           p.created_at, u.last_sign_in_at
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.startups s on s.id = p.startup_id
    where nullif(trim(p_search), '') is null
       or p.full_name ilike '%' || trim(p_search) || '%'
       or u.email ilike '%' || trim(p_search) || '%'
    order by p.created_at desc
    limit least(greatest(coalesce(p_limit, 50), 1), 200);
end;
$$;
revoke all on function public.admin_members(text, int) from public, anon;
grant execute on function public.admin_members(text, int) to authenticated;

-- Admin or member only; startup roles come from invitations (sync-in), never from here.
create function public.admin_set_role(p_user uuid, p_role public.user_role) returns void
language plpgsql security definer set search_path = '' as $$
declare v_old public.user_role;
begin
  if not (select private.is_admin_aal2()) then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
  if p_role = 'startup' then
    raise exception 'startup_role_by_invite' using errcode = 'P0001';
  end if;
  if p_user = (select auth.uid()) then
    raise exception 'own_role' using errcode = 'P0001';
  end if;
  select role into v_old from public.profiles where id = p_user for update;
  if not found then
    raise exception 'member_not_found' using errcode = 'P0001';
  end if;
  update public.profiles
     set role = p_role, startup_id = case when p_role = 'member' then null else startup_id end
   where id = p_user;
end;
$$;
revoke all on function public.admin_set_role(uuid, public.user_role) from public, anon;
grant execute on function public.admin_set_role(uuid, public.user_role) to authenticated;

create function public.admin_set_suspended(p_user uuid, p_suspended boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_admin_aal2()) then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
  if p_user = (select auth.uid()) then
    raise exception 'own_account' using errcode = 'P0001';
  end if;
  update public.profiles
     set suspended_at = case when p_suspended then coalesce(suspended_at, now()) end
   where id = p_user;
  if not found then
    raise exception 'member_not_found' using errcode = 'P0001';
  end if;
end;
$$;
revoke all on function public.admin_set_suspended(uuid, boolean) from public, anon;
grant execute on function public.admin_set_suspended(uuid, boolean) to authenticated;

-- KVKK deletion request: the account and its profile go; rows the member created elsewhere keep
-- no link to them (created_by is set null by the foreign keys). The audit row keeps only the id.
create function public.admin_delete_member(p_user uuid, p_confirm text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_admin_aal2()) then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
  if p_user = (select auth.uid()) then
    raise exception 'own_account' using errcode = 'P0001';
  end if;
  if coalesce(p_confirm, '') <> 'SİL' then
    raise exception 'confirm_required' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.profiles where id = p_user and role = 'admin') then
    raise exception 'admin_account' using errcode = 'P0001';
  end if;
  delete from auth.users where id = p_user;
  if not found then
    raise exception 'member_not_found' using errcode = 'P0001';
  end if;
end;
$$;
revoke all on function public.admin_delete_member(uuid, text) from public, anon;
grant execute on function public.admin_delete_member(uuid, text) to authenticated;

-- Panel overview for Site yönetimi: one row per startup with its panel state and progress.
create function public.admin_startups() returns table (
  id uuid, name text, membership public.membership_kind, panel_enabled boolean,
  users int, invites int, milestones_done int, milestones_total int, last_kpi_period date)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not (select private.is_admin()) then
    raise exception 'admin_only' using errcode = '42501';
  end if;
  return query
    select s.id, s.name, s.membership, s.panel_enabled,
           (select count(*)::int from public.profiles p
             where p.startup_id = s.id and p.role = 'startup' and p.suspended_at is null),
           (select count(*)::int from public.startup_invites i where i.startup_id = s.id),
           (select count(*)::int from public.startup_milestones m
             where m.startup_id = s.id and m.done_at is not null),
           (select count(*)::int from public.startup_milestones m where m.startup_id = s.id),
           (select max(k.period) from public.kpi_measurements k where k.startup_id = s.id)
    from public.startups s
    order by s.panel_enabled desc, s.name;
end;
$$;
revoke all on function public.admin_startups() from public, anon;
grant execute on function public.admin_startups() to authenticated;
