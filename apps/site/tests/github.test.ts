import { describe, expect, it } from 'vitest';
import { readRepo } from '../src/lib/github';

const json = (body: unknown, ok = true) =>
  Promise.resolve({ ok, json: () => Promise.resolve(body) } as Response);

describe('readRepo', () => {
  it('reads the repository and the first line of each commit', async () => {
    const fake = ((url: string) =>
      url.endsWith('/commits?per_page=5')
        ? json([
            {
              sha: 'abcdef1234567',
              html_url: 'https://github.com/o/r/commit/abc',
              commit: {
                message: 'feat: x\n\nCo-Authored-By: y',
                committer: { date: '2026-12-07T10:00:00Z' },
              },
            },
          ])
        : json({
            full_name: 'o/r',
            html_url: 'https://github.com/o/r',
            description: 'Örnek',
            license: { spdx_id: 'MIT' },
            language: 'TypeScript',
            pushed_at: '2026-12-07T10:00:00Z',
            private: false,
          })) as unknown as typeof fetch;
    const info = await readRepo('o/r', { fetch: fake });
    expect(info?.license).toBe('MIT');
    expect(info?.commits).toEqual([
      {
        sha: 'abcdef1',
        message: 'feat: x',
        date: '2026-12-07T10:00:00Z',
        url: 'https://github.com/o/r/commit/abc',
      },
    ]);
  });

  it('returns null when GitHub refuses or a repository is private', async () => {
    const refused = (() => json({}, false)) as unknown as typeof fetch;
    expect(await readRepo('o/r', { fetch: refused })).toBeNull();
    const offline = (() => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
    expect(await readRepo('o/r', { fetch: offline })).toBeNull();
  });
});
