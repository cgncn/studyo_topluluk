-- Ek bilgi (Çağan, 12/12/2026): instead of a long form, the team sends one or two questions for
-- one application, idea or founder application, and the person answers only those.
-- Questions come from Yönetim through sync-in (service role); answers go back through sync-out.
-- A startup or map applicant (no account needed) answers with the tracking code; a member answers
-- the questions about their own idea or founder application. Nobody reads the table directly.

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  yonetim_id uuid not null unique,
  kind text not null check (kind in ('application', 'idea', 'founder')),
  -- the Topluluk id of the application, idea or founder application
  source_id uuid not null,
  questions text[] not null check (cardinality(questions) between 1 and 2
    and array_position(questions, null) is null),
  answers text[] check (answers is null or cardinality(answers) = cardinality(questions)),
  answered_at timestamptz,
  asked_at timestamptz not null default now()
);
create index on public.follow_ups (source_id);
create index on public.follow_ups (answered_at);
create trigger set_updated_at before update on public.follow_ups
  for each row execute function public.set_updated_at();
alter table public.follow_ups enable row level security;
revoke all on public.follow_ups from anon, authenticated;

-- Whose is a follow-up: the member behind an idea or founder application (applications: nobody,
-- they are answered with the tracking code).
create function private.follow_up_owner(p_kind text, p_source uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select case p_kind
    when 'idea' then (select created_by from public.idea_submissions where id = p_source)
    when 'founder' then (select created_by from public.founder_applications where id = p_source)
  end;
$$;

-- Open questions of the signed-in member, with what they are about.
create function public.my_follow_ups() returns table (id uuid, kind text, about text, questions text[], asked_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.id, f.kind,
         case f.kind when 'idea' then (select title from public.idea_submissions where id = f.source_id)
                     else 'Kurucu başvurun' end,
         f.questions, f.asked_at
  from public.follow_ups f
  where f.answered_at is null and f.kind in ('idea', 'founder')
    and private.follow_up_owner(f.kind, f.source_id) = (select auth.uid())
  order by f.asked_at;
$$;

-- Open questions of an application, by its tracking code.
create function public.follow_ups_by_code(p_code text) returns table (id uuid, questions text[], asked_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.id, f.questions, f.asked_at
  from public.follow_ups f
  join public.applications a on a.id = f.source_id
  where f.kind = 'application' and f.answered_at is null
    and a.tracking_code = lower(trim(p_code))
  order by f.asked_at;
$$;

create function private.check_answers(p_questions text[], p_answers text[]) returns void
language plpgsql immutable set search_path = '' as $$
declare a text;
begin
  if p_answers is null or cardinality(p_answers) <> cardinality(p_questions) then
    raise exception 'answers_needed' using errcode = 'P0001';
  end if;
  foreach a in array p_answers loop
    if length(coalesce(trim(a), '')) not between 1 and 2000 then
      raise exception 'answers_needed' using errcode = 'P0001';
    end if;
  end loop;
end;
$$;

-- Answers once; later answers are refused so what the team read stays as it was.
create function public.answer_follow_up(p_id uuid, p_answers text[], p_code text default null)
returns void
language plpgsql security definer set search_path = '' as $$
declare
  f public.follow_ups;
begin
  select * into f from public.follow_ups where id = p_id;
  if f.id is null or f.answered_at is not null then
    raise exception 'follow_up_closed' using errcode = 'P0001';
  end if;
  if f.kind = 'application' then
    if p_code is null or not exists (
      select 1 from public.applications a
      where a.id = f.source_id and a.tracking_code = lower(trim(p_code))
    ) then
      raise exception 'follow_up_closed' using errcode = 'P0001';
    end if;
  elsif private.follow_up_owner(f.kind, f.source_id) is distinct from (select auth.uid()) then
    raise exception 'follow_up_closed' using errcode = 'P0001';
  end if;
  perform private.check_answers(f.questions, p_answers);
  update public.follow_ups
    set answers = (select array_agg(trim(x) order by n) from unnest(p_answers) with ordinality as t(x, n)),
        answered_at = now()
    where id = p_id;
end;
$$;

revoke all on function public.my_follow_ups(), public.follow_ups_by_code(text),
  public.answer_follow_up(uuid, text[], text) from public;
grant execute on function public.my_follow_ups() to authenticated;
grant execute on function public.follow_ups_by_code(text), public.answer_follow_up(uuid, text[], text)
  to anon, authenticated;
