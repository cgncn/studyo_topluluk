import { describe, expect, it } from 'vitest';
import { startupApplicationSchema, toSubmission } from './applications';

const valid = {
  tracks: ['codevelop', 'community'],
  startup_name: 'Örnek Girişim',
  website: '',
  description: 'Örnek: atölyeler için bakım planlama yazılımı geliştiriyoruz.',
  eskisehir: 'active',
  listing_id: '',
  applicant_name: 'Örnek Kişi',
  email: 'Ornek@Example.test',
  consent: true,
};

describe('startup application flow', () => {
  it('accepts a complete form and keeps name and e-mail out of the payload', () => {
    const app = startupApplicationSchema.parse(valid);
    expect(app.email).toBe('ornek@example.test');
    expect(app.website).toBeUndefined();
    expect(app.listing_id).toBeUndefined();
    const sub = toSubmission(app);
    expect(sub.payload).not.toHaveProperty('email');
    expect(sub.payload).not.toHaveProperty('applicant_name');
    expect(sub.payload).toMatchObject({
      tracks: ['codevelop', 'community'],
      startup_name: 'Örnek Girişim',
      eskisehir: 'active',
    });
  });

  it('needs at least one way of working together', () => {
    const r = startupApplicationSchema.safeParse({ ...valid, tracks: [] });
    expect(r.error?.issues[0]?.path).toEqual(['tracks']);
  });

  it('cannot be sent without the consent box', () => {
    const r = startupApplicationSchema.safeParse({ ...valid, consent: false });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(['consent']);
  });

  it('checks e-mail, description length, the Eskişehir tie and website', () => {
    const r = startupApplicationSchema.safeParse({
      ...valid,
      email: 'x',
      description: 'kısa',
      eskisehir: 'başka',
      website: 'ftp://x',
    });
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual([
      'description',
      'email',
      'eskisehir',
      'website',
    ]);
  });
});
