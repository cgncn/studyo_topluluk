-- Task 4.3: the year-round startup application form.
-- Submissions go through submit_application (consent, honeypot, tracking code); a trigger caps
-- every insert path at 3 applications per e-mail address per 24 hours.

create function private.applications_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is not null and (
    select count(*) from public.applications a
    where lower(a.email) = lower(new.email) and a.created_at > now() - interval '24 hours'
  ) >= 3 then
    raise exception 'rate_limited' using errcode = 'P0001',
      hint = 'Aynı e-posta adresinden günde en fazla 3 başvuru yapılabilir.';
  end if;
  return new;
end;
$$;

create trigger applications_rate_limit before insert on public.applications
  for each row execute function private.applications_rate_limit();

-- Returns the tracking code shown to the applicant. A filled honeypot gets a code that leads
-- nowhere and nothing is stored, so a bot cannot tell it was caught.
create function public.submit_application(
  p_type public.application_type,
  p_applicant_name text,
  p_email text,
  p_payload jsonb,
  p_consent boolean,
  p_honeypot text default ''
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  code text;
begin
  if coalesce(p_honeypot, '') <> '' then
    return encode(extensions.gen_random_bytes(6), 'hex');
  end if;
  if p_consent is not true then
    raise exception 'consent_required' using errcode = 'P0001';
  end if;
  if p_type not in ('startup', 'map_listing') then
    raise exception 'type_not_open' using errcode = 'P0001';
  end if;
  if p_email is null or p_email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(p_email) > 320 then
    raise exception 'invalid_email' using errcode = 'P0001';
  end if;
  if length(coalesce(trim(p_applicant_name), '')) not between 2 and 200 then
    raise exception 'invalid_name' using errcode = 'P0001';
  end if;
  if jsonb_typeof(coalesce(p_payload, '{}')) <> 'object' or length(p_payload::text) > 20000 then
    raise exception 'invalid_payload' using errcode = 'P0001';
  end if;

  insert into public.applications (type, applicant_name, email, payload, kvkk_consent_at, created_by)
  values (p_type, trim(p_applicant_name), lower(trim(p_email)), coalesce(p_payload, '{}'), now(), auth.uid())
  returning tracking_code into code;
  return code;
end;
$$;

-- Only the status name, nothing else about the application.
create function public.application_status_by_code(p_code text) returns text
language sql stable security definer set search_path = '' as $$
  select status::text from public.applications where tracking_code = lower(trim(p_code));
$$;

revoke all on function public.submit_application(public.application_type, text, text, jsonb, boolean, text) from public;
revoke all on function public.application_status_by_code(text) from public;
grant execute on function public.submit_application(public.application_type, text, text, jsonb, boolean, text)
  to anon, authenticated;
grant execute on function public.application_status_by_code(text) to anon, authenticated;

-- Monthly totals for the form page (counts only).
create view public.public_application_counts as
  select to_char(date_trunc('month', created_at at time zone 'Europe/Istanbul'), 'YYYY-MM') as month,
         count(*)::bigint as applications
  from public.applications
  where type = 'startup'
  group by 1;

grant select on public.public_application_counts to anon, authenticated;
