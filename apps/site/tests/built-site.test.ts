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
      '/haberler/index.html',
      '/sosyal-medya/index.html',
      '/inovasyon-merkezi/index.html',
      '/kvkk/index.html',
      '/kullanim-sartlari/index.html',
      '/etkinlikler/index.html',
      '/etkinlikler/yarismalar/index.html',
      '/basvuru/index.html',
      '/basvuru-durumu/index.html',
      '/girisimler/index.html',
      '/girisimler/kayit/index.html',
      '/acik-cagrilar/index.html',
      '/fikrini-getir/index.html',
      '/kurucu-basvurusu/index.html',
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

  // Task 4B.1: information architecture.
  const page = (rel: string) => new JSDOM(readFileSync(join(DIST, rel), 'utf8')).window.document;
  const redirects = existsSync(join(DIST, '_redirects'))
    ? readFileSync(join(DIST, '_redirects'), 'utf8')
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'))
        .map((l) => l.split(/\s+/) as [string, string, string])
    : [];

  /** A site path resolves when a built file serves it. */
  const served = (path: string): boolean => {
    const clean = path.replace(/[#?].*$/, '').replace(/\/$/, '');
    if (clean === '') return existsSync(join(DIST, 'index.html'));
    return [clean, `${clean}.html`, join(clean, 'index.html')].some(
      (p) => existsSync(join(DIST, p)) && statSync(join(DIST, p)).isFile(),
    );
  };
  /** Fragment targets on the home page, e.g. /#biz. */
  const anchorExists = (path: string): boolean => {
    const [base, hash] = path.split('#');
    if (!hash) return true;
    const file = !base || base === '/' ? 'index.html' : join(base, 'index.html');
    return existsSync(join(DIST, file)) && page(file).getElementById(hash) !== null;
  };

  it('has the glass top bar: logo bubble, two-way switch, round profile button', () => {
    for (const file of files) {
      const doc = new JSDOM(readFileSync(file, 'utf8')).window.document;
      const header = doc.getElementById('site-header')!;
      const nav = header.querySelector('nav[aria-label="Ana menü"]')!;
      expect([...nav.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
        '/girisimler',
        '/etkinlikler',
      ]);
      expect(header.querySelector('a.glass-logo[href="/"]')).not.toBeNull();
      expect(header.querySelector('a.glass-profile[href="/giris"]')).not.toBeNull();
      expect(header.querySelector('a[href="/basvuru"]')).toBeNull();
    }
    const side = (rel: string) =>
      page(rel).querySelector('.glass-switch')?.getAttribute('data-side');
    expect(side('index.html')).toBe('0');
    expect(side('girisimler/index.html')).toBe('0');
    expect(side('etkinlikler/index.html')).toBe('1');
    expect(side('etkinlikler/yarismalar/index.html')).toBe('1');
    expect(side('haberler/index.html')).toBeNull();
  });

  it('merges Kuruluş into Girişimler and gives each path its own page', () => {
    const doc = page('girisimler/index.html');
    expect(doc.querySelector('main #kurulus')).not.toBeNull();
    for (const id of ['kutuphane', 'fikir', 'kurucu'])
      expect(doc.getElementById(id), id).not.toBeNull();
    expect(served('/kurulus')).toBe(false);
    expect(page('acik-cagrilar/index.html').querySelector('h1')!.textContent).toBe('Açık çağrılar');
    expect(page('fikrini-getir/index.html').querySelector('h1')!.textContent).toBe('Fikrini getir');
    expect(page('kurucu-basvurusu/index.html').querySelector('h1')).not.toBeNull();
    expect(
      page('acik-cagrilar/index.html').querySelector('nav.glass-switch')!.getAttribute('data-side'),
    ).toBe('0');
  });

  it('shows events and competitions side by side, no tabs, subscribe box beside', () => {
    const doc = page('etkinlikler/index.html');
    expect(doc.querySelector('[role="tablist"]')).toBeNull();
    expect(doc.getElementById('etkinlik-baslik')!.textContent).toBe('Yaklaşan etkinlikler');
    expect(doc.getElementById('yarisma-baslik')!.textContent!.trim()).toBe('Yarışmalar');
    expect(doc.querySelector('aside a[href="/events.ics"]')).not.toBeNull();
  });

  it('calls it Açık çağrılar everywhere a visitor reads it', () => {
    for (const f of htmlFiles(DIST))
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/[Aa]çık projeler/);
  });

  it('has no broken internal link', () => {
    const broken: string[] = [];
    for (const file of files) {
      const doc = new JSDOM(readFileSync(file, 'utf8')).window.document;
      for (const a of doc.querySelectorAll('a[href^="/"]')) {
        const href = a.getAttribute('href')!;
        if (href.startsWith('//')) continue;
        const redirected = redirects.find(([from]) => from === href.replace(/[#?].*$/, ''));
        const target = (redirected ? redirected[1] : href).replace(/\?[^#]*/, '');
        if (!served(target) || !anchorExists(target))
          broken.push(`${file.slice(DIST.length)} → ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('sends every removed address to its new place with a 301', () => {
    for (const old of [
      '/hakkimizda',
      '/destek-talepleri',
      '/girisimler/destek-talepleri',
      '/yarismalar',
      '/kurulus',
    ]) {
      expect(served(old)).toBe(false);
      for (const from of [old, `${old}/`]) {
        const rule = redirects.find(([f]) => f === from);
        expect(rule?.[2]).toBe('301');
        expect(served(rule![1]) && anchorExists(rule![1])).toBe(true);
      }
    }
    expect(page('index.html').getElementById('biz')?.textContent).toContain(
      'Biz insanın oluşturma potansiyeline inanıyoruz.',
    );
  });

  it('venture pages: no empty section heading, no money data (4B.10)', () => {
    const pages = files.filter((f) =>
      /\/girisimler\/(?!kayit|destek-talepleri)[^/]+\/index\.html$/.test(f),
    );
    for (const f of pages) {
      const doc = new JSDOM(readFileSync(f, 'utf8')).window.document;
      for (const h of doc.querySelectorAll('main section > h2')) {
        const rest = [...h.parentElement!.children].filter((c) => c !== h);
        expect(
          rest.some((c) => c.textContent!.trim()),
          `${f}: ${h.textContent}`,
        ).toBe(true);
      }
      expect(doc.body.textContent!.toLocaleLowerCase('tr')).not.toMatch(
        /değerleme|yatırım turu|hisse oranı/,
      );
      expect(doc.querySelector('meta[property="og:image"]')).not.toBeNull();
      const ld = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!);
      expect(ld['@type']).toBe('Organization');
    }
  });

  it('one sign-in window, no separate sign-up (4B.8)', () => {
    const doc = new JSDOM(readFileSync(`${DIST}/giris/index.html`, 'utf8')).window.document;
    expect(doc.querySelector('h1')?.textContent).toBe("Stüdyo'ya hoş geldin");
    expect(doc.body.textContent).not.toMatch(/Üye ol|Zaten üye|Hesabın yok mu/);
  });
  it('keeps a visible focus ring and a natural tab order (4B.6)', () => {
    const css = readdirSync(join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => readFileSync(join(DIST, '_astro', f), 'utf8'))
      .join('\n');
    expect(css).toMatch(/:focus-visible\{[^}]*outline/);
    for (const file of files) {
      const doc = new JSDOM(readFileSync(file, 'utf8')).window.document;
      expect(doc.querySelectorAll('[class*="outline-none"]').length, file).toBe(0);
      for (const el of doc.querySelectorAll('[tabindex]')) {
        expect(Number(el.getAttribute('tabindex')), file).toBeLessThanOrEqual(0);
      }
    }
  });
});
