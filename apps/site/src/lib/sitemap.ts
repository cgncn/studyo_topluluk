/** Writes /sitemap.xml after the build from the pages Astro actually generated. */
import type { AstroIntegration } from 'astro';
import { writeFile } from 'node:fs/promises';

/** Pages that are only useful to the person using them. */
const PRIVATE = new Set(['404', 'giris', 'profil', 'basvuru-durumu']);

export function sitemap(): AstroIntegration {
  let site = '';
  return {
    name: 'sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site!;
      },
      'astro:build:done': async ({ dir, pages }) => {
        const urls = pages
          .map((p) => p.pathname.replace(/\/$/, ''))
          .filter((path) => !PRIVATE.has(path))
          .sort()
          .map((path) => new URL(path ? `/${path}/` : '/', site).href)
          .map((url) => `  <url><loc>${url}</loc></url>`);
        await writeFile(
          new URL('sitemap.xml', dir),
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
        );
      },
    },
  };
}
