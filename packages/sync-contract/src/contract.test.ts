import { describe, expect, it } from 'vitest';
import {
  CONTRACT_VERSION,
  HEADER_SIGNATURE,
  HEADER_TIMESTAMP,
  HEADER_VERSION,
  MAX_SKEW_MS,
  pullBody,
  pushBody,
  signedHeaders,
  verifyRequest,
} from './index.ts';

const SECRET = 'a'.repeat(32);
const BODY = JSON.stringify({ version: CONTRACT_VERSION, projects: [] });
const NOW = 1_800_000_000_000;
const ID = '11111111-1111-4111-8111-111111111111';

const check = async (headers: Record<string, string>, body = BODY, secret: string = SECRET) =>
  verifyRequest({ secret, headers: new Headers(headers), body, now: NOW });

describe('signing', () => {
  it('accepts a fresh, correctly signed request', async () => {
    expect(await check(await signedHeaders(SECRET, BODY, NOW))).toEqual({ ok: true });
  });

  it('rejects a missing signature', async () => {
    const h = await signedHeaders(SECRET, BODY, NOW);
    delete h[HEADER_SIGNATURE];
    expect(await check(h)).toEqual({ ok: false, reason: 'missing-headers' });
    expect(await check({})).toEqual({ ok: false, reason: 'missing-headers' });
  });

  it('rejects a wrong signature, a changed body and a wrong secret', async () => {
    const h = await signedHeaders(SECRET, BODY, NOW);
    expect(await check({ ...h, [HEADER_SIGNATURE]: '00'.repeat(32) })).toEqual({
      ok: false,
      reason: 'bad-signature',
    });
    expect(await check({ ...h, [HEADER_SIGNATURE]: 'zz' })).toEqual({
      ok: false,
      reason: 'bad-signature',
    });
    expect(await check(h, BODY + ' ')).toEqual({ ok: false, reason: 'bad-signature' });
    expect(await check(h, BODY, 'b'.repeat(32))).toEqual({ ok: false, reason: 'bad-signature' });
  });

  it('rejects a timestamp older than 5 minutes (and one from the future)', async () => {
    const old = await signedHeaders(SECRET, BODY, NOW - MAX_SKEW_MS - 1);
    expect(await check(old)).toEqual({ ok: false, reason: 'stale-timestamp' });
    const edge = await signedHeaders(SECRET, BODY, NOW - MAX_SKEW_MS);
    expect(await check(edge)).toEqual({ ok: true });
    const future = await signedHeaders(SECRET, BODY, NOW + MAX_SKEW_MS + 1);
    expect(await check(future)).toEqual({ ok: false, reason: 'stale-timestamp' });
    const h = await signedHeaders(SECRET, BODY, NOW);
    expect(await check({ ...h, [HEADER_TIMESTAMP]: 'abc' })).toEqual({
      ok: false,
      reason: 'stale-timestamp',
    });
  });

  it('rejects another contract version, even with a valid signature', async () => {
    const h = await signedHeaders(SECRET, BODY, NOW);
    expect(await check({ ...h, [HEADER_VERSION]: '999' })).toEqual({
      ok: false,
      reason: 'version-mismatch',
    });
  });

  it('rejects when no usable secret is configured', async () => {
    const h = await signedHeaders(SECRET, BODY, NOW);
    expect(await check(h, BODY, '')).toEqual({ ok: false, reason: 'missing-secret' });
    expect(await check(h, BODY, 'short')).toEqual({ ok: false, reason: 'missing-secret' });
  });
});

describe('push schema', () => {
  const project = {
    yonetim_id: ID,
    name: 'Örnek',
    sector: null,
    stage: 'idea',
    team_size: 3,
    repo_url: null,
  };

  it('accepts a valid push and an empty one', () => {
    expect(pushBody.safeParse({ version: CONTRACT_VERSION }).success).toBe(true);
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, projects: [project] }).success).toBe(
      true,
    );
  });

  it('rejects a field that is not in the contract', () => {
    expect(
      pushBody.safeParse({
        version: CONTRACT_VERSION,
        projects: [{ ...project, phone: '5551112233' }],
      }).success,
    ).toBe(false);
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, people: [] }).success).toBe(false);
    expect(
      pushBody.safeParse({
        version: CONTRACT_VERSION,
        investments: [{ yonetim_id: ID, company_name: 'A', closed_year: 2026, amount: 5 }],
      }).success,
    ).toBe(false);
  });

  it('rejects another version in the body', () => {
    expect(pushBody.safeParse({ version: '2' }).success).toBe(false);
  });

  describe('venture page fields of a listing (4B.10)', () => {
    const listing = {
      yonetim_org_id: ID,
      name: 'Örnek Girişim',
      sector: null,
      address: null,
      lat: null,
      lng: null,
      website: null,
      contact_email: null,
      studio_member: true,
    };
    const push = (extra: Record<string, unknown>) =>
      pushBody.safeParse({ version: CONTRACT_VERSION, listings: [{ ...listing, ...extra }] })
        .success;

    it('accepts a listing without them and with them', () => {
      expect(push({})).toBe(true);
      expect(
        push({
          slug: 'ornek-girisim',
          tagline: 'Tek cümle.',
          description: null,
          stage: 'building',
          social_urls: ['https://example.test/ornek'],
          looking_for_roles: ['Yazılım'],
          team: [{ name: 'Örnek Kişi', role: 'Kurucu', linkedin_url: null }],
          activities: [{ date: '2026-11-01', kind: 'event', title: 'Örnek', link_url: null }],
        }),
      ).toBe(true);
    });

    it('carries nothing more about a team member than name, role and LinkedIn', () => {
      const member = { name: 'Örnek Kişi', role: 'Kurucu', linkedin_url: null };
      expect(push({ team: [{ ...member, email: 'kisi@example.test' }] })).toBe(false);
      expect(push({ team: [{ ...member, phone: '5551112233' }] })).toBe(false);
    });

    it('has no valuation, round or share field and checks the slug', () => {
      expect(push({ valuation: 1 })).toBe(false);
      expect(push({ round: 'seed' })).toBe(false);
      expect(push({ slug: 'Bozuk Slug' })).toBe(false);
      expect(push({ stage: 'unicorn' })).toBe(false);
    });
  });
});

describe('pull schema', () => {
  it('rejects unknown fields in nested records', () => {
    const base = {
      version: CONTRACT_VERSION,
      generated_at: '2026-12-07T00:00:00Z',
      member_count: 1,
      applications: [],
      startup_progress: [],
      referral_updates: [],
      request_counts: [],
    };
    expect(pullBody.safeParse(base).success).toBe(true);
    expect(pullBody.safeParse({ ...base, member_emails: [] }).success).toBe(false);
    expect(
      pullBody.safeParse({
        ...base,
        request_counts: [{ metric: 'open', value: 1, requester: 'x' }],
      }).success,
    ).toBe(false);
  });
});

describe('Kuruluş collections (4B.7)', () => {
  const ID2 = '22222222-2222-4222-8222-222222222222';
  const card = {
    yonetim_id: ID2,
    kind: 'library_idea',
    title: 'Örnek proje',
    summary: null,
    sector: null,
    stage: 'team_search',
    roles: ['Örnek rol'],
    source_url: null,
    sort: 1,
  };

  it('pushes library cards and statuses, nothing else', () => {
    const ok = pushBody.safeParse({
      version: CONTRACT_VERSION,
      library_projects: [card],
      founding_decisions: [{ kind: 'idea', id: ID2, status: 'in_review' }],
    });
    expect(ok.success).toBe(true);
    expect(
      pushBody.safeParse({ version: CONTRACT_VERSION, library_projects: [{ ...card, budget: 5 }] })
        .success,
    ).toBe(false);
    expect(
      pushBody.safeParse({
        version: CONTRACT_VERSION,
        founding_decisions: [{ kind: 'idea', id: ID2, status: 'accepted' }],
      }).success,
    ).toBe(false);
  });

  it('pulls ideas and founder applications as optional collections', () => {
    const base = {
      version: CONTRACT_VERSION,
      generated_at: '2026-12-08T10:00:00Z',
      member_count: 1,
      applications: [],
      startup_progress: [],
      referral_updates: [],
      request_counts: [],
    };
    expect(pullBody.safeParse(base).success).toBe(true);
    const founder = {
      id: ID2,
      applicant_name: 'Örnek Kişi',
      applicant_email: 'kisi@example.test',
      about: null,
      skills: ['Yazılım'],
      sectors: [],
      time_commitment: 'Tam zamanlı',
      interested_projects: [ID2],
      has_cv: true,
      status: 'new',
      portfolio: [{ title: 'Örnek iş', description: null, url: 'https://example.test' }],
      created_at: '2026-12-08T10:00:00Z',
      updated_at: '2026-12-08T10:00:00Z',
    };
    expect(pullBody.safeParse({ ...base, founder_applications: [founder] }).success).toBe(true);
    expect(
      pullBody.safeParse({ ...base, founder_applications: [{ ...founder, cv_path: 'x.pdf' }] })
        .success,
    ).toBe(false);
  });
});

describe('İz duvarı (4B.12)', () => {
  const entry = {
    yonetim_id: '33333333-3333-4333-8333-333333333333',
    founder_name: 'Örnek Girişimci',
    startup_name: 'Örnek Girişim',
    startup_url: 'https://example.test',
    year: 2026,
    photo_key: '0f8b6a2e-1c3d-4e5f-8a9b-0c1d2e3f4a5b.jpg',
    photo_url: 'https://example.test/storage/v1/object/sign/iz-duvari/a.jpg?token=x',
    sort: 1,
  };

  it('pushes entries with a signed photo link', () => {
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, iz_wall: [entry] }).success).toBe(true);
  });

  it('carries the story, sector and milestones when Yonetim sends them', () => {
    const story = {
      ...entry,
      sector: 'Enerji',
      story: 'Örnek hikâye.',
      milestones: [{ date: '2026-03-01', title: 'İlk prototip' }],
    };
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, iz_wall: [story] }).success).toBe(true);
    for (const milestones of [
      [{ date: '01/03/2026', title: 'x' }],
      [{ date: '2026-03-01', title: '' }],
      [{ date: '2026-03-01', title: 'x', secret: 1 }],
    ])
      expect(
        pushBody.safeParse({ version: CONTRACT_VERSION, iz_wall: [{ ...entry, milestones }] })
          .success,
      ).toBe(false);
  });

  it('refuses extra fields, odd photo keys and non-web links', () => {
    const bad = [
      { ...entry, consent: true },
      { ...entry, photo_key: '../x.jpg' },
      { ...entry, photo_key: 'a.gif' },
      { ...entry, photo_url: 'file:///etc/passwd' },
      { ...entry, startup_url: 'javascript:alert(1)' },
      { ...entry, founder_name: '' },
    ];
    for (const row of bad)
      expect(pushBody.safeParse({ version: CONTRACT_VERSION, iz_wall: [row] }).success).toBe(false);
  });
});

describe('push events: detail card fields', () => {
  const event = {
    yonetim_id: ID,
    type: 'event',
    title: 'Örnek etkinlik',
    starts_at: '2026-12-20T15:00:00Z',
    ends_at: null,
    venue: null,
    participant_count: 0,
  };
  const ok = (row: object) =>
    pushBody.safeParse({ version: CONTRACT_VERSION, events: [row] }).success;

  it('accepts events with and without description and seat counts', () => {
    expect(ok(event)).toBe(true);
    expect(ok({ ...event, description: 'Örnek', capacity: 110, seats_taken: 72 })).toBe(true);
    expect(ok({ ...event, description: null, capacity: null, seats_taken: null })).toBe(true);
  });

  it('refuses a zero capacity, negative seats and an over-long description', () => {
    expect(ok({ ...event, capacity: 0 })).toBe(false);
    expect(ok({ ...event, seats_taken: -1 })).toBe(false);
    expect(ok({ ...event, description: 'x'.repeat(5001) })).toBe(false);
  });
});

describe('startup panel invitations (task 6.2)', () => {
  const startup = {
    yonetim_org_id: ID,
    name: 'Örnek Girişim',
    sector: null,
    website: null,
    contact_email: null,
    studio_member: true,
    membership: 'studio',
    panel_enabled: true,
  };
  it('accepts a startup without the list (older Yönetim) and with it, in lower case', () => {
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, startups: [startup] }).success).toBe(
      true,
    );
    const parsed = pushBody.parse({
      version: CONTRACT_VERSION,
      startups: [{ ...startup, invite_emails: ['Kurucu@Ornek.Test'] }],
    });
    expect(parsed.startups?.[0]?.invite_emails).toEqual(['kurucu@ornek.test']);
  });
  it('rejects something that is not an address', () => {
    expect(
      pushBody.safeParse({
        version: CONTRACT_VERSION,
        startups: [{ ...startup, invite_emails: ['not an address'] }],
      }).success,
    ).toBe(false);
  });
});

describe('referral steps (task 6.4)', () => {
  const pull = {
    version: CONTRACT_VERSION,
    generated_at: '2026-12-13T10:00:00Z',
    member_count: 1,
    applications: [],
    startup_progress: [],
    request_counts: [],
  };
  it('carries the step next to the old answer, and still accepts an answer without it', () => {
    const update = { yonetim_id: ID, response: 'interested', responded_at: '2026-12-13T10:00:00Z' };
    expect(pullBody.safeParse({ ...pull, referral_updates: [update] }).success).toBe(true);
    expect(
      pullBody.safeParse({ ...pull, referral_updates: [{ ...update, status: 'applied' }] }).success,
    ).toBe(true);
    expect(
      pullBody.safeParse({ ...pull, referral_updates: [{ ...update, status: 'won' }] }).success,
    ).toBe(false);
  });
  it('sends the opportunity deadline with a referral', () => {
    const referral = {
      yonetim_id: ID,
      yonetim_org_id: ID,
      title: 'Örnek fırsat',
      summary: null,
      link_url: null,
      deadline_at: '2027-01-31T20:59:00Z',
    };
    expect(pushBody.safeParse({ version: CONTRACT_VERSION, referrals: [referral] }).success).toBe(
      true,
    );
  });
});
