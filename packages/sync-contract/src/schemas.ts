import { z } from 'zod';

/**
 * Bumped on every breaking change of the push or pull shape. Both sides send it in the
 * x-sync-version header and inside the body; a request with another value is rejected.
 */
export const CONTRACT_VERSION = '1';

/**
 * Every object is strict: a field that is not listed here is rejected, so personal data
 * cannot travel by accident. Only `applications` (pull) carries a name and e-mail, because
 * an application form is personal by nature; and a listing's `team` carries name and role of
 * members whose consent to appear on the site is recorded in Yonetim (task 4B.10); and an
 * iz wall entry carries the founder's name, sent only with their written consent (task 4B.12).
 */
const strict = <T extends z.ZodRawShape>(shape: T) => z.object(shape).strict();

const id = z.uuid();
const text = z.string().max(20_000);
const shortText = z.string().max(500);
const nullableShort = shortText.nullable();

// ------------------------------------------------------------------ push: Yonetim -> Topluluk

export const pushProject = strict({
  yonetim_id: id,
  name: shortText.min(1),
  sector: nullableShort,
  stage: nullableShort,
  team_size: z.number().int().min(0).nullable(),
  repo_url: z.url().max(2000).nullable(),
});

export const pushEvent = strict({
  yonetim_id: id,
  type: shortText.min(1),
  title: shortText.min(1),
  starts_at: z.iso.datetime({ offset: true }).nullable(),
  ends_at: z.iso.datetime({ offset: true }).nullable(),
  venue: nullableShort,
  participant_count: z.number().int().min(0),
  // Event detail card (12/12/2026). Optional so a Yönetim that does not send them yet still syncs.
  description: z.string().max(5000).nullable().optional(),
  capacity: z.number().int().min(1).nullable().optional(),
  seats_taken: z.number().int().min(0).nullable().optional(),
});

export const pushNews = strict({
  yonetim_id: id,
  title: shortText.min(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(200),
  body_markdown: text.nullable(),
  cover_path: nullableShort,
  published_at: z.iso.datetime({ offset: true }).nullable(),
});

export const VENTURE_STAGES = [
  'research',
  'validation',
  'building',
  'launched',
  'scaling',
] as const;

/** A team member with recorded site consent: name, role, LinkedIn. Nothing else. */
export const ventureTeamMember = strict({
  name: shortText.min(1),
  role: shortText.min(1),
  linkedin_url: z.url().max(2000).nullable(),
});

export const ventureActivity = strict({
  date: z.iso.date(),
  kind: z.enum(['milestone', 'event', 'achievement']),
  title: shortText.min(1),
  link_url: z.url().max(2000).nullable(),
});

/** Map listing of an Eskisehir startup; contact_email must be a corporate address. */
export const pushStartupListing = strict({
  yonetim_org_id: id,
  name: shortText.min(1),
  sector: nullableShort,
  address: nullableShort,
  lat: z.number().min(-90).max(90).nullable(),
  lng: z.number().min(-180).max(180).nullable(),
  website: z.url().max(2000).nullable(),
  contact_email: z.email().max(320).nullable(),
  studio_member: z.boolean(),
  // Venture page (task 4B.10). Optional so that an older sender still fits.
  slug: z
    .string()
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .nullable()
    .optional(),
  tagline: z.string().max(200).nullable().optional(),
  description: z.string().max(2000).nullable().optional(),
  stage: z.enum(VENTURE_STAGES).nullable().optional(),
  social_urls: z.array(z.url().max(2000)).max(8).optional(),
  looking_for_roles: z.array(shortText.min(1)).max(12).optional(),
  team: z.array(ventureTeamMember).max(50).optional(),
  activities: z.array(ventureActivity).max(200).optional(),
});

/** Cumulative figures only: no per-company amount, no investor. */
export const pushInvestmentTotals = strict({
  cumulative_amount: z.number().min(0),
  investment_count: z.number().int().min(0),
});

export const pushInvestment = strict({
  yonetim_id: id,
  company_name: shortText.min(1),
  closed_year: z.number().int().min(2000).max(2100),
});

/** Startup record, badge and panel decision (Topluluk `startups`). */
export const pushStartup = strict({
  yonetim_org_id: id,
  name: shortText.min(1),
  sector: nullableShort,
  website: z.url().max(2000).nullable(),
  contact_email: z.email().max(320).nullable(),
  studio_member: z.boolean(),
  membership: z.enum(['studio', 'independent', 'none']),
  panel_enabled: z.boolean(),
  // Startup panel (task 6.2): the addresses invited to the panel. When present it is the full
  // list for this startup; optional so that an older Yönetim still fits.
  invite_emails: z.array(z.email().max(320).toLowerCase()).max(20).optional(),
});

/** An opportunity card forwarded to a startup (Topluluk `referrals`). */
export const pushReferral = strict({
  yonetim_id: id,
  yonetim_org_id: id,
  title: shortText.min(1),
  summary: text.nullable(),
  link_url: z.url().max(2000).nullable(),
  // The opportunity's deadline (task 6.4): "başvuracağız" puts it on the startup's roadmap.
  // Optional so that an older Yönetim still fits.
  deadline_at: z.iso.datetime({ offset: true }).nullable().optional(),
});

/** Decision on an application; `application_id` is the id of the record in Topluluk. */
export const pushApplicationDecision = strict({
  application_id: id,
  status: z.enum(['in_review', 'accepted', 'rejected']),
});

/** Kütüphanemiz card (task 4B.7): a project or a library idea that is looking for a team. */
export const pushLibraryProject = strict({
  yonetim_id: id,
  kind: z.enum(['project', 'library_idea']),
  title: shortText.min(1),
  summary: z.string().max(4000).nullable(),
  sector: nullableShort,
  stage: nullableShort,
  roles: z.array(shortText.min(1)).max(30),
  source_url: z.url().max(2000).nullable(),
  sort: z.number().int(),
});

export const FOUNDING_STATUSES = [
  'new',
  'in_review',
  'projectized',
  'team_forming',
  'closed',
] as const;

/** Ek bilgi (12/12/2026): one or two questions from the team about one submission. */
export const pushFollowUp = strict({
  yonetim_id: id,
  kind: z.enum(['application', 'idea', 'founder']),
  source_id: id,
  questions: z.array(z.string().trim().min(1).max(500)).min(1).max(2),
});

/** The answers to a follow-up, once given. */
export const pullFollowUpAnswer = strict({
  yonetim_id: id,
  answers: z.array(z.string().max(2000)).min(1).max(2),
  answered_at: z.iso.datetime({ offset: true }),
});

/** Status of a member's idea or founder application, set in Yönetim (4B.7). */
export const pushFoundingDecision = strict({
  kind: z.enum(['idea', 'founder']),
  id,
  status: z.enum(FOUNDING_STATUSES),
});

/** One key milestone of a venture on the iz wall: a calendar day and a short line. */
export const izMilestone = strict({
  date: z.iso.date(),
  title: shortText.min(1),
});

/**
 * İz duvarı (task 4B.12): a framed handprint of a founder. Yonetim sends only entries with the
 * founder's written consent and a photo. The photo travels as a short-lived signed link to
 * Yonetim's private bucket; sync-in copies it once into Topluluk's public "iz" bucket under
 * <yonetim_id>/<photo_key> and fetches it again only when the key changes.
 */
export const pushIzWall = strict({
  yonetim_id: id,
  founder_name: shortText.min(1),
  startup_name: nullableShort,
  startup_url: z
    .url({ protocol: /^https?$/ })
    .max(2000)
    .nullable(),
  year: z.number().int().min(1900).max(2100).nullable(),
  photo_key: z.string().regex(/^[a-z0-9-]{8,80}\.(?:jpg|jpeg|png|webp)$/),
  photo_url: z.url({ protocol: /^https?$/ }).max(4000),
  sort: z.number().int(),
  // The venture's story card (Çağan, 12/12/2026): sector under the name, the story and its key
  // milestones. Optional, so a Yonetim that does not send them yet still passes.
  sector: nullableShort.optional(),
  story: z.string().max(8000).nullable().optional(),
  milestones: z.array(izMilestone).max(20).optional(),
});

/**
 * A push carries any subset of the collections. A collection that is present is the full
 * set of published records: sync-in upserts them and deletes the ones missing from it.
 * `startups`, `referrals` and `application_decisions` are upserts only (nothing is deleted):
 * a startup that is taken off is switched with `panel_enabled` / `membership`, not removed.
 */
export const pushBody = strict({
  version: z.literal(CONTRACT_VERSION),
  projects: z.array(pushProject).max(5000).optional(),
  events: z.array(pushEvent).max(5000).optional(),
  news: z.array(pushNews).max(5000).optional(),
  listings: z.array(pushStartupListing).max(5000).optional(),
  investment_totals: pushInvestmentTotals.optional(),
  investments: z.array(pushInvestment).max(5000).optional(),
  startups: z.array(pushStartup).max(5000).optional(),
  referrals: z.array(pushReferral).max(5000).optional(),
  application_decisions: z.array(pushApplicationDecision).max(5000).optional(),
  library_projects: z.array(pushLibraryProject).max(5000).optional(),
  founding_decisions: z.array(pushFoundingDecision).max(5000).optional(),
  follow_ups: z.array(pushFollowUp).max(5000).optional(),
  iz_wall: z.array(pushIzWall).max(5000).optional(),
});

export type PushBody = z.infer<typeof pushBody>;

// ------------------------------------------------------------------ pull: Topluluk -> Yonetim

export const pullApplication = strict({
  id,
  type: z.enum(['startup', 'map_listing', 'independent_startup']),
  applicant_name: shortText.nullable(),
  email: z.string().max(320).nullable(),
  payload: z.record(z.string(), z.unknown()),
  status: z.enum(['new', 'in_review', 'accepted', 'rejected']),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

/** Summary per startup, no free text. */
export const pullStartupProgress = strict({
  yonetim_org_id: id,
  current_stage: nullableShort,
  last_kpi_entry_at: z.iso.datetime({ offset: true }).nullable(),
  overdue_step_count: z.number().int().min(0),
  next_deadline_at: z.iso.datetime({ offset: true }).nullable(),
  reported_at: z.iso.datetime({ offset: true }),
});

export const REFERRAL_STATUSES = [
  'will_apply',
  'passed',
  'applied',
  'accepted',
  'rejected',
] as const;

export const pullReferralUpdate = strict({
  yonetim_id: id,
  response: z.enum(['interested', 'declined']),
  responded_at: z.iso.datetime({ offset: true }),
  // The startup's step (task 6.4); optional so that an older Topluluk still fits.
  status: z.enum(REFERRAL_STATUSES).nullable().optional(),
});

export const pullRequestCount = strict({
  metric: shortText.min(1),
  value: z.number().int().min(0),
});

const stamp = z.iso.datetime({ offset: true });

/** A member's idea (4B.7). Personal by nature: name and e-mail travel, as with applications. */
export const pullIdeaSubmission = strict({
  id,
  title: shortText.min(1),
  problem: text,
  audience: z.string().max(1000),
  sector: nullableShort,
  current_state: z.string().max(2000),
  owner_role: shortText,
  time_commitment: shortText,
  status: z.enum(FOUNDING_STATUSES),
  submitter_name: shortText.nullable(),
  submitter_email: z.string().max(320).nullable(),
  // Onboarding flow (12/12/2026): the choice and an optional link; optional so that an older
  // Topluluk still fits.
  kind: z.enum(['problem', 'technology', 'idea']).nullable().optional(),
  link: z.string().max(2000).nullable().optional(),
  created_at: stamp,
  updated_at: stamp,
});

/** A founder application with its portfolio; the CV itself stays in Topluluk (cv-link). */
export const pullFounderApplication = strict({
  id,
  applicant_name: shortText.nullable(),
  applicant_email: z.string().max(320).nullable(),
  about: z.string().max(4000).nullable(),
  skills: z.array(shortText).max(30),
  sectors: z.array(shortText).max(20),
  time_commitment: shortText,
  interested_projects: z.array(id).max(20),
  has_cv: z.boolean(),
  status: z.enum(FOUNDING_STATUSES),
  // Onboarding flow (12/12/2026): path, wished role, idea summary or the member's own idea.
  path: z.enum(['own_idea', 'studio_venture', 'call']).nullable().optional(),
  role: z.string().max(100).nullable().optional(),
  role_note: z.string().max(500).nullable().optional(),
  idea_summary: z.string().max(300).nullable().optional(),
  idea_id: id.nullable().optional(),
  portfolio: z
    .array(
      strict({
        title: shortText.min(1),
        description: z.string().max(2000).nullable(),
        url: z.string().max(2000).nullable(),
      }),
    )
    .max(50),
  created_at: stamp,
  updated_at: stamp,
});

/** Signed request for a short-lived link to one founder application's CV (4B.7). */
export const cvLinkRequest = strict({
  version: z.literal(CONTRACT_VERSION),
  application_id: id,
});
export const cvLinkResponse = strict({
  url: z.url(),
  expires_in: z.number().int().positive(),
});

/** Body of a sync-out request; `since` is signed together with the rest of the body. */
export const pullRequest = strict({
  version: z.literal(CONTRACT_VERSION),
  since: z.iso.datetime({ offset: true }).nullable(),
});

export type PullRequest = z.infer<typeof pullRequest>;

export const pullBody = strict({
  version: z.literal(CONTRACT_VERSION),
  generated_at: z.iso.datetime({ offset: true }),
  member_count: z.number().int().min(0),
  applications: z.array(pullApplication),
  startup_progress: z.array(pullStartupProgress),
  referral_updates: z.array(pullReferralUpdate),
  request_counts: z.array(pullRequestCount),
  // 4B.7; optional so that an older Topluluk still fits.
  idea_submissions: z.array(pullIdeaSubmission).max(5000).optional(),
  founder_applications: z.array(pullFounderApplication).max(5000).optional(),
  // Ek bilgi (12/12/2026); optional so that an older Topluluk still fits.
  follow_up_answers: z.array(pullFollowUpAnswer).max(5000).optional(),
});

export type PullBody = z.infer<typeof pullBody>;
