import { describe, expect, it } from 'vitest';
import { profileSchema, SOCIAL_PATTERNS } from './profile';

const base = {
  full_name: 'Örnek Üye',
  headline: '',
  bio: '',
  city: 'Eskişehir',
  linkedin_url: '',
  x_url: '',
  instagram_url: '',
  github_url: '',
  website_url: '',
  profile_public: true,
};

describe('profile links', () => {
  it.each([
    ['linkedin_url', 'https://www.linkedin.com/in/ornek', true],
    ['linkedin_url', 'http://linkedin.com/in/ornek', false],
    ['linkedin_url', 'https://linkedin.com.kotu.test/x', false],
    ['x_url', 'https://twitter.com/ornek', true],
    ['x_url', 'https://x.com/ornek', true],
    ['instagram_url', 'https://instagram.com/ornek', true],
    ['instagram_url', 'https://notinstagram.com/ornek', false],
    ['github_url', 'https://github.com/ornek', true],
    ['github_url', 'https://gitlab.com/ornek', false],
    ['website_url', 'https://ornek.test/sayfa', true],
    ['website_url', 'javascript:alert(1)', false],
  ] as const)('%s %s -> %s', (field, url, ok) => {
    expect(SOCIAL_PATTERNS[field].test(url)).toBe(ok);
  });

  it('turns blank fields into null and keeps the rest', () => {
    const p = profileSchema.parse(base);
    expect(p.headline).toBeNull();
    expect(p.city).toBe('Eskişehir');
  });

  it('refuses an invalid link with a message', () => {
    const r = profileSchema.safeParse({ ...base, github_url: 'https://gitlab.com/x' });
    expect(r.error?.issues[0]?.message).toMatch(/GitHub/);
  });
});
