import { describe, expect, it } from 'vitest';
import {
  listingChangeSchema,
  mapListingSchema,
  ownerDomains,
  ownsListing,
  toMapSubmission,
  webHost,
} from './mapListings';

const base = {
  applicant_name: 'Örnek Kişi',
  email: 'Ornek@Example.test',
  startup_name: 'Örnek Girişim',
  consent: true,
};

describe('mapListingSchema', () => {
  it('needs sector and address to add a listing', () => {
    const r = mapListingSchema.safeParse(base);
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0])).toEqual(['sector', 'address']);
  });

  it('only adds: the public form cannot ask to remove', () => {
    const r = mapListingSchema.safeParse({
      ...base,
      action: 'remove',
      sector: 'Yazılım',
      address: 'Odunpazarı',
    });
    expect(r.success).toBe(false);
  });

  it('keeps name and e-mail out of the payload', () => {
    const r = mapListingSchema.parse({
      ...base,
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

  it('drops empty fields of a change', () => {
    expect(listingChangeSchema.parse({ sector: '', address: 'Tepebaşı', website: '' })).toEqual({
      address: 'Tepebaşı',
    });
  });
});

describe('listing ownership', () => {
  const firm = { website: 'https://www.Ornekfirma.test/hakkimizda', contact_email: null };
  const gmail = { website: null, contact_email: 'girisim@gmail.com' };

  it('reads the host of a web address', () => {
    expect(webHost(firm.website)).toBe('ornekfirma.test');
    expect(webHost('ftp://x.test')).toBeNull();
  });

  it('accepts any address on the website domain', () => {
    expect(ownsListing('ali@ornekfirma.test', firm)).toBe(true);
    expect(ownsListing('ali@baska.test', firm)).toBe(false);
    expect(ownerDomains(firm)).toEqual({ domains: ['ornekfirma.test'], exact: null });
  });

  it('on a free mail domain only the exact contact address counts', () => {
    expect(ownsListing('Girisim@gmail.com', gmail)).toBe(true);
    expect(ownsListing('birisi@gmail.com', gmail)).toBe(false);
    expect(ownerDomains(gmail)).toEqual({ domains: [], exact: 'girisim@gmail.com' });
  });
});
