/**
 * Images made at build time from the logo files in packages/ui and the brand colour in the design
 * tokens. Build only (sharp and the file system); do not import from an island.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const TOKENS = join(process.cwd(), '..', '..', 'packages', 'design-tokens', 'tokens.json');
const LOGOS = join(process.cwd(), '..', '..', 'packages', 'ui', 'src', 'assets');
const CLEAR = { r: 0, g: 0, b: 0, alpha: 0 };

/** The brand colour from the design tokens source (the generated dist is not committed). */
async function brand(): Promise<string> {
  const json = JSON.stringify(JSON.parse(await readFile(TOKENS, 'utf8')));
  const hit = /"name":"brand","value":\{"light":"(#[0-9A-Fa-f]{6})"/.exec(json);
  if (!hit) throw new Error('tokens.json: brand rengi bulunamadı');
  return hit[1]!;
}

/** A logo centred on the brand colour; the white handprint unless another file is given. */
export async function brandCard(
  width: number,
  height: number,
  size: number,
  logo = join(LOGOS, 'el-izi-beyaz.png'),
): Promise<Buffer> {
  const inner = await sharp(logo)
    .resize(size, size, { fit: 'contain', background: CLEAR })
    .png()
    .toBuffer();
  return sharp({ create: { width, height, channels: 4, background: await brand() } })
    .composite([{ input: inner, gravity: 'center' }])
    .png()
    .toBuffer();
}

/** The vermilion handprint on a transparent square, for the browser tab. */
export function tabIcon(size: number): Promise<Buffer> {
  return sharp(join(LOGOS, 'el-izi-vermilyon.png'))
    .resize(size, size, { fit: 'contain', background: CLEAR })
    .png()
    .toBuffer();
}

export const pngResponse = (png: Buffer): Response =>
  new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
