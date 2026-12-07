/**
 * Open Graph image of one venture page (task 4B.10), 1200 × 630 PNG made at build time.
 * The venture's cover photo when it exists (girisim-<slug>-kapak); otherwise its logo, or the
 * Stüdyo handprint, on the brand colour. No text is drawn: the title travels in og:title.
 */
import type { APIRoute } from 'astro';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { getStartups, type StartupListing } from '../../../lib/data';
import { pageSlug } from '../../../lib/startups';
import { uniquePages, ventureSlots } from '../../../lib/venture';

const W = 1200;
const H = 630;
const ASSETS = join(process.cwd(), 'src', 'assets', 'gorseller');
const TOKENS = join(process.cwd(), '..', '..', 'packages', 'design-tokens', 'tokens.json');
const MARK = join(process.cwd(), '..', '..', 'packages', 'ui', 'src', 'assets', 'el-izi-beyaz.png');

/** The brand colour from the design tokens source (the generated dist is not committed). */
async function brand(): Promise<string> {
  const json = JSON.stringify(JSON.parse(await readFile(TOKENS, 'utf8')));
  const hit = /"name":"brand","value":\{"light":"(#[0-9A-Fa-f]{6})"/.exec(json);
  if (!hit) throw new Error('tokens.json: brand rengi bulunamadı');
  return hit[1]!;
}

export async function getStaticPaths() {
  return uniquePages(await getStartups()).map((s) => ({
    params: { slug: pageSlug(s) },
    props: { s },
  }));
}

async function find(name: string): Promise<string | null> {
  const files = await readdir(ASSETS).catch(() => [] as string[]);
  const hit = files.find((f) => new RegExp(`^${name}\\.(jpe?g|png|webp|avif)$`).test(f));
  return hit ? join(ASSETS, hit) : null;
}

export async function ogImage(s: StartupListing): Promise<Buffer> {
  const slots = ventureSlots(s);
  const cover = await find(slots.cover);
  if (cover) return sharp(cover).resize(W, H, { fit: 'cover' }).png().toBuffer();
  const logo = (await find(slots.logo)) ?? MARK;
  const inner = await sharp(logo)
    .resize(320, 320, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: { width: W, height: H, channels: 4, background: await brand() },
  })
    .composite([{ input: inner, gravity: 'center' }])
    .png()
    .toBuffer();
}

export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await ogImage((props as { s: StartupListing }).s)), {
    headers: { 'content-type': 'image/png' },
  });
