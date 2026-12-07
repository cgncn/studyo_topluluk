import { describe, expect, it } from 'vitest';
import {
  FOUNDING_ERRORS,
  STATUS_LABEL,
  cvProblem,
  founderSchema,
  ideaSchema,
  portfolioItemSchema,
  splitList,
  storagePath,
} from '../src/lib/founding';
import { FOUNDING } from '../src/lib/content';

const idea = {
  title: 'Örnek fikir',
  problem: 'Örnek problem cümlesi.',
  audience: 'Örnek kitle',
  current_state: 'Yalnızca fikir',
  owner_role: 'Ürün',
  time_commitment: 'Yarı zamanlı',
  kvkk: true,
  terms: true,
};

describe('Kuruluş forms (4B.7)', () => {
  it('needs both consents for an idea', () => {
    expect(ideaSchema.safeParse(idea).success).toBe(true);
    const r = ideaSchema.safeParse({ ...idea, kvkk: false, terms: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(['kvkk', 'terms']);
  });

  it('has no city field or limit', () => {
    expect(Object.keys(ideaSchema.shape)).not.toContain('city');
    expect(Object.keys(founderSchema.shape)).not.toContain('city');
  });

  it('needs a skill and checks the wished projects', () => {
    const base = {
      skills: splitList('yazılım, , tasarım '),
      sectors: [],
      time_commitment: 'Tam zamanlı',
      interested_projects: [],
      kvkk: true,
      terms: true,
    };
    expect(base.skills).toEqual(['yazılım', 'tasarım']);
    expect(founderSchema.safeParse(base).success).toBe(true);
    expect(founderSchema.safeParse({ ...base, skills: [] }).success).toBe(false);
    expect(founderSchema.safeParse({ ...base, interested_projects: ['x'] }).success).toBe(false);
  });

  it('accepts only PDF CVs up to 5 MB', () => {
    expect(cvProblem({ type: 'application/pdf', size: 1000, name: 'cv.pdf' })).toBeNull();
    expect(cvProblem({ type: 'image/png', size: 1000, name: 'cv.png' })).toMatch(/PDF/);
    expect(cvProblem({ type: 'application/pdf', size: 6 * 1024 * 1024, name: 'cv.pdf' })).toMatch(
      /5 MB/,
    );
  });

  it('stores files in the member folder the bucket policy expects', () => {
    const uid = '00000000-0000-4000-8000-000000000001';
    const path = storagePath(uid, 'cv', 'p/df', 42);
    expect(path).toBe(`${uid}/cv-42.pdf`);
    expect(path).toMatch(/^[0-9a-f-]{36}\/[^/]+\.pdf$/);
  });

  it('allows only web links in the portfolio', () => {
    expect(
      portfolioItemSchema.safeParse({ title: 'İş', url: 'https://example.test/a' }).success,
    ).toBe(true);
    expect(portfolioItemSchema.safeParse({ title: 'İş', url: '' }).success).toBe(true);
    expect(portfolioItemSchema.safeParse({ title: 'İş', url: 'javascript:alert(1)' }).success).toBe(
      false,
    );
  });

  it('labels every status and the closed-forms error', () => {
    expect(Object.keys(STATUS_LABEL)).toEqual([
      'new',
      'in_review',
      'projectized',
      'team_forming',
      'closed',
    ]);
    expect(FOUNDING_ERRORS.forms_closed).toBeTruthy();
  });

  it('uses the texts of site-metinleri §12', () => {
    expect(FOUNDING.title).toBe('Seni yalnız bırakmıyoruz. Ortağın oluyoruz.');
    expect(FOUNDING.idea.submit).toBe('Fikrimi gönder');
    expect(FOUNDING.founder.submit).toBe('Başvurumu gönder');
    const all = JSON.stringify(FOUNDING);
    expect(all).not.toMatch(/yarat|var et|ödül/i);
  });
});
