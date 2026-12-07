import { describe, expect, it } from 'vitest';
import { mapListingSchema, toMapSubmission } from './mapListings';

const base = {
  applicant_name: 'Örnek Kişi',
  email: 'Ornek@Example.test',
  startup_name: 'Örnek Girişim',
  consent: true,
};

describe('mapListingSchema', () => {
  it('needs sector and address to add a listing', () => {
    const r = mapListingSchema.safeParse({ ...base, action: 'add' });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(['sector', 'address']);
  });

  it('needs the listing for update and remove', () => {
    const r = mapListingSchema.safeParse({ ...base, action: 'remove' });
    expect(r.error?.issues[0]?.path[0]).toBe('listing_id');
    const ok = mapListingSchema.safeParse({
      ...base,
      action: 'remove',
      listing_id: '00000000-0000-4000-8000-00000000c001',
      sector: '',
    });
    expect(ok.success).toBe(true);
  });

  it('keeps name and e-mail out of the payload', () => {
    const r = mapListingSchema.parse({
      ...base,
      action: 'add',
      sector: 'Yazılım',
      address: 'Odunpazarı',
      website: 'https://ornek.test',
    });
    const sub = toMapSubmission(r);
    expect(sub.email).toBe('ornek@example.test');
    expect(sub.payload).toEqual({
      action: 'add',
      startup_name: 'Örnek Girişim',
      sector: 'Yazılım',
      address: 'Odunpazarı',
      website: 'https://ornek.test',
    });
  });
});
