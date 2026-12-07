// @vitest-environment node
/**
 * Checks the static build (apps/site/dist): every page passes axe-core, has lang="tr", one h1 and
 * a skip link, and no page carries investment calls or angel network content (only a link).
 * Run `pnpm build` first; CI builds before testing.
 */
import axe from 'axe-core';
import { JSDOM } from 'jsdom';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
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

describe.skipIf(!built)('built site', () => {
  const files = built ? htmlFiles(DIST) : [];

  it('has the pages of task 4.1', () => {
    const rel = files.map((f) => f.slice(DIST.length));
    for (const page of [
      '/index.html',
      '/hakkimizda/index.html',
      '/haberler/index.html',
      '/sosyal-medya/index.html',
      '/inovasyon-merkezi/index.html',
      '/kvkk/index.html',
      '/kullanim-sartlari/index.html',
      '/etkinlikler/index.html',
      '/yarismalar/index.html',
      '/basvuru/index.html',
      '/basvuru-durumu/index.html',
      '/girisimler/index.html',
      '/girisimler/kayit/index.html',
      '/acik-veri/index.html',
      '/acik-kaynak/index.html',
      '/giris/index.html',
      '/profil/index.html',
    ])
      expect(rel).toContain(page);
  });

  it.each(files.map((f) => [f.slice(DIST.length), f]))('%s is accessible', async (_name, file) => {
    const html = readFileSync(file, 'utf8');
    const dom = new JSDOM(html);
    const { document } = dom.window;
    expect(document.documentElement.lang).toBe('tr');
    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelector('a[href="#icerik"]')).not.toBeNull();
    const report = await axe.run(document.documentElement, {
      // jsdom cannot compute colours; contrast is covered by the design token tests.
      rules: { 'color-contrast': { enabled: false } },
    } as axe.RunOptions);
    expect(report.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  it('publishes a subscribable /events.ics', () => {
    const ics = readFileSync(join(DIST, 'events.ics'), 'utf8');
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.trimEnd().endsWith('END:VCALENDAR')).toBe(true);
  });

  it('carries no investment call or angel network content', () => {
    for (const file of files) {
      const text = new JSDOM(readFileSync(file, 'utf8')).window.document.body.textContent ?? '';
      expect(text).not.toMatch(/yatırım yap|yatırımcı ol|açık tur|değerleme/i);
    }
  });

  it('shows no e-mail address on member profile pages', () => {
    for (const file of files.filter((f) => f.includes(`${join('dist', 'uye')}`))) {
      const html = readFileSync(file, 'utf8');
      expect(html).not.toMatch(/mailto:/i);
      const text = new JSDOM(html).window.document.body.textContent ?? '';
      expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    }
  });
});
