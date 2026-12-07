import { describe, expect, it } from 'vitest';
import { readUserRepos } from '../src/lib/github';
import {
  PROVIDERS,
  SIGN_IN,
  enabledProviders,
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
    expect(SIGN_IN.email).toBe('E-posta ile bağlantı gönder');
    expect(JSON.stringify(SIGN_IN)).not.toMatch(/yarat|var et|ödül/i);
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
