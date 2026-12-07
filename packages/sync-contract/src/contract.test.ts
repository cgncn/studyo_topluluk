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
