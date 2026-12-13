-- Local test data. No real people: every record is marked "örnek" and uses example.test addresses.

-- Local test users (password for all: yerel-test-sifresi).
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current,
  phone_change, phone_change_token, reauthentication_token
)
select '00000000-0000-0000-0000-000000000000', u.id::uuid, 'authenticated', 'authenticated', u.email,
  extensions.crypt('yerel-test-sifresi', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', u.name), now(), now(),
  '', '', '', '', '', '', '', ''
from (values
  ('00000000-0000-4000-8000-0000000000a1', 'admin@example.test', 'Örnek Yönetici'),
  ('00000000-0000-4000-8000-0000000000b2', 'startup@example.test', 'Örnek Girişimci'),
  ('00000000-0000-4000-8000-0000000000b3', 'startup2@example.test', 'Örnek Girişimci İki'),
  ('00000000-0000-4000-8000-0000000000c4', 'uye@example.test', 'Örnek Üye'),
  ('00000000-0000-4000-8000-0000000000c5', 'uye2@example.test', 'Örnek Üye İki')
) as u(id, email, name);

insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id::text, u.id, jsonb_build_object('sub', u.id::text, 'email', u.email), 'email', now(), now(), now()
from auth.users u;

insert into public.startups (id, yonetim_org_id, name, sector, website, contact_email, studio_member, membership, panel_enabled)
values
  ('00000000-0000-4000-8000-00000000c001', '00000000-0000-4000-8000-00000000f001', 'Örnek Girişim A', 'Yazılım',
   'https://ornek-girisim-a.example.test', 'info@ornek-girisim-a.example.test', true, 'studio', true),
  ('00000000-0000-4000-8000-00000000c002', '00000000-0000-4000-8000-00000000f002', 'Örnek Girişim B', 'Enerji',
   'https://ornek-girisim-b.example.test', 'info@ornek-girisim-b.example.test', false, 'independent', true);

-- The signup trigger made everyone a member; promote the test users by hand.
update public.profiles set role = 'admin' where id = '00000000-0000-4000-8000-0000000000a1';
update public.profiles set role = 'startup', startup_id = '00000000-0000-4000-8000-00000000c001'
  where id = '00000000-0000-4000-8000-0000000000b2';
update public.profiles set role = 'startup', startup_id = '00000000-0000-4000-8000-00000000c002'
  where id = '00000000-0000-4000-8000-0000000000b3';
update public.profiles set profile_public = true, headline = 'Örnek başlık'
  where id = '00000000-0000-4000-8000-0000000000c4';

insert into public.pub_startups (yonetim_org_id, name, sector, address, lat, lng, website, contact_email, studio_member)
values
  ('00000000-0000-4000-8000-00000000f001', 'Örnek Girişim A', 'Yazılım', 'Eskişehir', 39.7767, 30.5206,
   'https://ornek-girisim-a.example.test', 'info@ornek-girisim-a.example.test', true),
  ('00000000-0000-4000-8000-00000000f002', 'Örnek Girişim B', 'Enerji', 'Eskişehir', 39.7700, 30.5100,
   'https://ornek-girisim-b.example.test', 'info@ornek-girisim-b.example.test', false);

-- Venture page fields (4B.10) for one listing; the other stays bare to show the empty case.
update public.pub_startups set slug = 'ornek-girisim-a', tagline = 'Örnek tek cümlelik tanım.',
  description = 'Örnek açıklama paragrafı.', stage = 'building',
  social_urls = '{https://example.test/ornek-girisim-a}', looking_for_roles = '{Örnek rol}',
  team = '[{"name": "Örnek Kişi Bir", "role": "Kurucu", "linkedin_url": null}]',
  activities = '[{"date": "2026-11-01", "kind": "achievement", "title": "Örnek başarı", "link_url": null}]'
where yonetim_org_id = '00000000-0000-4000-8000-00000000f001';

insert into public.pub_projects (yonetim_id, name, sector, stage, team_size)
values ('00000000-0000-4000-8000-0000000a0001', 'Örnek proje', 'Yazılım', 'idea', 3);

insert into public.pub_events (yonetim_id, type, title, starts_at, ends_at, venue, participant_count)
values ('00000000-0000-4000-8000-0000000b0001', 'event', 'Örnek etkinlik', now() + interval '14 days',
        now() + interval '14 days 2 hours', 'Eskişehir', 40);

insert into public.pub_news (yonetim_id, title, slug, body_markdown, published_at)
values ('00000000-0000-4000-8000-0000000c0001', 'Örnek haber', 'ornek-haber', 'Örnek içerik.', now());

insert into public.pub_investment_totals (cumulative_amount, investment_count) values (0, 0);

insert into public.applications (type, applicant_name, email, payload, kvkk_consent_at)
values ('startup', 'Örnek Başvuran', 'basvuran@example.test', '{"not":"örnek başvuru"}', now());

-- Örnek sync tabloları (task 2.4)
insert into public.referrals (yonetim_id, startup_id, title, summary)
values ('00000000-0000-4000-8000-0000000d0001', '00000000-0000-4000-8000-00000000c001', 'Örnek fırsat', 'Örnek fırsat özeti.');
insert into public.startup_progress (startup_id, current_stage, overdue_step_count)
values ('00000000-0000-4000-8000-00000000c001', 'Örnek aşama', 1)
on conflict (startup_id) do update set current_stage = excluded.current_stage,
  overdue_step_count = excluded.overdue_step_count;
