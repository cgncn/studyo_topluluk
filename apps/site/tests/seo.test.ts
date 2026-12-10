// @vitest-environment node
/**
 * Search and sharing files of the static build (apps/site/dist): icons, Open Graph image,
 * sitemap and robots.txt. Run `pnpm build` first; CI builds before testing.
 */
import { JSDOM } from 'jsdom';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

const DIST = join(import.meta.dirname, '..', 'dist');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}

const built = existsSync(DIST);
if (!built && process.env.CI)
  throw new Error('apps/site/dist yok: testten önce pnpm build çalıştır.');

const read = (file: string) => readFileSync(join(DIST, file), 'utf8');
const head = (file: string) => new JSDOM(readFileSync(file, 'utf8')).window.document.head;
/** The file in dist that an address on this site points to. */
const local = (url: string) => join(DIST, new URL(url, 'https://x.test').pathname);

describe.skipIf(!built)('built site: search and sharing', () => {
  const files = built ? htmlFiles(DIST) : [];

  it('gives every page icons and a share image that exist', () => {
    for (const file of files) {
      const h = head(file);
      for (const selector of ['link[rel="icon"]', 'link[rel="apple-touch-icon"]']) {
        const href = h.querySelector(selector)?.getAttribute('href');
        expect(href && existsSync(local(href)), `${file}: ${selector}`).toBeTruthy();
      }
      const og = h.querySelector('meta[property="og:image"]')?.getAttribute('content');
      expect(og && existsSync(local(og)), `${file}: og:image`).toBeTruthy();
    }
  });

  it('makes the default share image 1200 × 630', async () => {
    const { width, height } = await sharp(join(DIST, 'og.png')).metadata();
    expect([width, height]).toEqual([1200, 630]);
  });

  it('lists the public pages in the sitemap with their canonical addresses', () => {
    const listed = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
    const canonical = (page: string) =>
      head(join(DIST, page, 'index.html'))
        .querySelector('link[rel="canonical"]')!
        .getAttribute('href')!;
    for (const page of ['.', 'kurulus', 'girisimler', 'etkinlikler', 'haberler', 'kvkk'])
      expect(listed).toContain(canonical(page));
    for (const page of ['giris', 'profil', 'basvuru-durumu'])
      expect(listed).not.toContain(canonical(page));
    expect(listed.filter((url) => url.includes('404'))).toEqual([]);
    for (const url of listed) expect(existsSync(join(local(url), 'index.html')), url).toBe(true);
  });

  it('points robots.txt at the sitemap and allows crawling', () => {
    const robots = read('robots.txt');
    const origin = new URL(
      head(join(DIST, 'index.html')).querySelector('link[rel="canonical"]')!.getAttribute('href')!,
    ).origin;
    expect(robots).toContain('User-agent: *\nAllow: /');
    expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });
});
