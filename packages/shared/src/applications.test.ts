import { describe, expect, it } from 'vitest';
import { startupApplicationSchema, toSubmission } from './applications';

const valid = {
  applicant_name: 'Örnek Kişi',
  email: 'Ornek@Example.test',
  startup_name: 'Örnek Girişim',
  sector: 'Yazılım',
  stage: 'idea',
  team_size: '3',
  description: 'Örnek açıklama: '.repeat(5),
  website: '',
  consent: true,
};

describe('startup application form', () => {
  it('accepts a complete form and keeps name and e-mail out of the payload', () => {
    const app = startupApplicationSchema.parse(valid);
    expect(app.email).toBe('ornek@example.test');
    expect(app.team_size).toBe(3);
    expect(app.website).toBeUndefined();
    const sub = toSubmission(app);
    expect(sub.payload).not.toHaveProperty('email');
    expect(sub.payload).not.toHaveProperty('applicant_name');
    expect(sub.payload).toMatchObject({ startup_name: 'Örnek Girişim', team_size: 3 });
  });

  it('cannot be sent without the consent box', () => {
    const r = startupApplicationSchema.safeParse({ ...valid, consent: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['consent']);
  });

  it('checks e-mail, description length and website', () => {
    const r = startupApplicationSchema.safeParse({
      ...valid,
      email: 'x',
      description: 'kısa',
      website: 'ftp://x',
    });
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual([
      'description',
      'email',
      'website',
    ]);
  });
});
