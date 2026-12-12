import { describe, expect, it } from 'vitest';
import { readUserRepos } from '../src/lib/github';
import {
  PROVIDERS,
  SIGN_IN,
  enabledProviders,
  isNoAccount,
  parseInterests,
  redirectTo,
} from '../src/lib/signin';

describe('single sign-in (4B.8)', () => {
  it('shows only providers switched on in Supabase Auth', () => {
    expect(
      enabledProviders({
        external: { google: false, github: false, linkedin_oidc: false, email: true },
      }),
    ).toEqual([]);
    expect(enabledProviders({ external: { github: true, google: true } })).toEqual([
      'google',
      'github',
    ]);
    expect(enabledProviders({ external: { linkedin: true, linkedin_oidc: 'true' } })).toEqual([]);
    expect(enabledProviders(null)).toEqual([]);
    expect(enabledProviders({})).toEqual([]);
  });

  it('uses the texts of site-metinleri', () => {
    expect(PROVIDERS.map((p) => p.label)).toEqual([
      'Google ile devam et',
      'LinkedIn ile devam et',
      'GitHub ile devam et',
    ]);
    expect(SIGN_IN.title).toBe("Stüdyo'ya hoş geldin");
    expect(SIGN_IN.githubNote).toBe('yazılımcılara öneriyoruz');
    expect(SIGN_IN.submit).toBe('Giriş yap');
    expect(SIGN_IN.newTitle).toBe('Doğrulama maili gönderildi');
    expect(JSON.stringify(SIGN_IN)).not.toMatch(/yarat|var et|ödül/i);
  });

  it('tells an unknown address from other errors', () => {
    expect(isNoAccount({ code: 'otp_disabled', message: 'Signups not allowed for otp' })).toBe(
      true,
    );
    expect(isNoAccount({ message: 'Signups not allowed for otp' })).toBe(true);
    expect(isNoAccount({ code: 'over_email_send_rate_limit', message: 'rate limit' })).toBe(false);
    expect(isNoAccount(null)).toBe(false);
  });

  it('lands on the profile, where the welcome step waits', () => {
    expect(redirectTo('https://studyo.example/')).toBe('https://studyo.example/profil');
  });

  it('reads interests', () => {
    expect(parseInterests(' yazılım, tarım,, yazılım ,tasarım ')).toEqual([
      'yazılım',
      'tarım',
      'tasarım',
    ]);
    expect(parseInterests(Array.from({ length: 30 }, (_, i) => `i${i}`).join(','))).toHaveLength(
      20,
    );
  });

  it('lists only own, public, non-fork repositories', async () => {
    const fake = (async () =>
      new Response(
        JSON.stringify([
          {
            name: 'a',
            html_url: 'https://github.com/x/a',
            description: null,
            language: 'TS',
            fork: false,
            private: false,
            archived: false,
          },
          {
            name: 'b',
            html_url: 'https://github.com/x/b',
            description: null,
            language: null,
            fork: true,
            private: false,
            archived: false,
          },
          {
            name: 'c',
            html_url: 'https://github.com/x/c',
            description: null,
            language: null,
            fork: false,
            private: false,
            archived: true,
          },
          {
            name: 'd',
            html_url: 'javascript:alert(1)',
            description: null,
            language: null,
            fork: false,
            private: false,
            archived: false,
          },
        ]),
      )) as unknown as typeof fetch;
    expect((await readUserRepos('ornek-kod', { fetch: fake })).map((r) => r.name)).toEqual(['a']);
    expect(await readUserRepos('../etc', { fetch: fake })).toEqual([]);
  });
});

describe('account step keeps the first target (4B.14)', async () => {
  const { accountHref, hasSession, rememberNext, safeNext, takeNext } =
    await import('../src/lib/next');
  const memory = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
    };
  };

  it('accepts only same-site paths', () => {
    expect(safeNext('/fikrini-getir')).toBe('/fikrini-getir');
    expect(safeNext('/profil?devam=kurucu')).toBe('/profil?devam=kurucu');
    expect(safeNext('https://evil.example')).toBeNull();
    expect(safeNext('//evil.example')).toBeNull();
    expect(safeNext('/giris?next=/x')).toBeNull();
    expect(safeNext(null)).toBeNull();
  });

  it('builds the account link and returns the target once, within the hour', () => {
    expect(accountHref('/fikrini-getir')).toBe('/giris?kayit=1&next=%2Ffikrini-getir');
    expect(accountHref('/x', false)).toBe('/giris?next=%2Fx');
    const store = memory();
    rememberNext(store, '/fikrini-getir', 0);
    expect(takeNext(store, 1000)).toBe('/fikrini-getir');
    expect(takeNext(store, 1000)).toBeNull();
    rememberNext(store, '/acik-cagrilar', 0);
    expect(takeNext(store, 2 * 60 * 60 * 1000)).toBeNull();
    rememberNext(store, 'https://evil.example', 0);
    expect(takeNext(store, 0)).toBeNull();
  });

  it('spots a stored Supabase session', () => {
    const keys = ['theme', 'sb-abc-auth-token'];
    expect(hasSession({ length: 2, key: (i: number) => keys[i] ?? null })).toBe(true);
    expect(hasSession({ length: 1, key: () => 'theme' })).toBe(false);
  });
});
