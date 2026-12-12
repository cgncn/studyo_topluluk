/**
 * Backdrop of the iz wall (Çağan, 12/12/2026: the office wall photo will not exist for a long
 * time). Until a file named iz-duvari-arka lands in src/assets/gorseller/, the wall is a white
 * pencil drawing of empty frames on the dark brand ground, in the style of the sketch scenes:
 * frames waiting for their handprints. This module holds the frame layout and the hand-drawn
 * line generator, so the drawing is the same on every build.
 */

/** true when the wall photo has been added (then ArtSlot shows it, with its credit) */
export function hasWallPhoto(
  files: Record<string, unknown> = import.meta.glob(
    '../assets/gorseller/*.{jpg,jpeg,png,webp,avif}',
    {
      eager: true,
    },
  ),
): boolean {
  return Object.keys(files).some((path) => /\/iz-duvari-arka\.[a-z]+$/.test(path));
}

export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A salon hang on a 1600 x 900 wall; the middle band stays readable on a phone crop too. */
export const FRAMES: Frame[] = [
  { x: 60, y: 90, w: 190, h: 240 },
  { x: 290, y: 60, w: 260, h: 200 },
  { x: 300, y: 300, w: 150, h: 190 },
  { x: 80, y: 380, w: 180, h: 180 },
  { x: 490, y: 300, w: 210, h: 270 },
  { x: 600, y: 70, w: 170, h: 190 },
  { x: 810, y: 50, w: 230, h: 290 },
  { x: 750, y: 380, w: 180, h: 230 },
  { x: 970, y: 390, w: 250, h: 190 },
  { x: 1080, y: 90, w: 180, h: 230 },
  { x: 1300, y: 60, w: 240, h: 190 },
  { x: 1300, y: 290, w: 170, h: 210 },
  { x: 1260, y: 540, w: 260, h: 200 },
  { x: 110, y: 600, w: 230, h: 180 },
  { x: 380, y: 610, w: 170, h: 210 },
  { x: 600, y: 650, w: 220, h: 170 },
  { x: 870, y: 640, w: 170, h: 200 },
  { x: 1080, y: 620, w: 140, h: 180 },
];

/** Small deterministic random source, so every build draws the same wall. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * One hand-drawn rectangle: four slightly bent strokes that run a little past the corners, the
 * way a pencil overshoots. Returns SVG path data.
 */
export function sketchRect(f: Frame, rand: () => number, wobble = 3): string {
  const j = () => (rand() - 0.5) * 2 * wobble;
  const over = () => 4 + rand() * 6;
  type Pt = [number, number];
  const corners: Pt[] = (
    [
      [f.x, f.y],
      [f.x + f.w, f.y],
      [f.x + f.w, f.y + f.h],
      [f.x, f.y + f.h],
    ] as Pt[]
  ).map(([x, y]) => [x + j(), y + j()] as Pt);
  return corners
    .map((a, i) => {
      const b = corners[(i + 1) % 4]!;
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const o1 = over();
      const o2 = over();
      const sx = a[0] - ux * o1;
      const sy = a[1] - uy * o1;
      const ex = b[0] + ux * o2;
      const ey = b[1] + uy * o2;
      const bend = j() * 1.5;
      const cx = (sx + ex) / 2 - uy * bend;
      const cy = (sy + ey) / 2 + ux * bend;
      return `M${r1(sx)} ${r1(sy)} Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}`;
    })
    .join(' ');
}

/** inner mat of a frame, inset by a share of its shorter side */
export const matOf = (f: Frame, share = 0.16): Frame => {
  const inset = Math.min(f.w, f.h) * share;
  return { x: f.x + inset, y: f.y + inset, w: f.w - inset * 2, h: f.h - inset * 2 };
};

/** Every line of the wall: outer frame, mat, and the wire to its nail. */
export function wallPaths(seed = 12): string[] {
  const rand = seeded(seed);
  return FRAMES.flatMap((f) => {
    const nx = f.x + f.w / 2;
    const ny = f.y - 22 - rand() * 10;
    const wire = `M${r1(f.x + f.w * 0.22)} ${r1(f.y + 2)} L${r1(nx)} ${r1(ny)} L${r1(f.x + f.w * 0.78)} ${r1(f.y + 2)}`;
    const nail = `M${r1(nx - 3)} ${r1(ny)} L${r1(nx + 3)} ${r1(ny)}`;
    return [sketchRect(f, rand), sketchRect(matOf(f), rand, 2), wire, nail];
  });
}

/**
 * The wall as one 1600 x 900 tile, used as a CSS mask: strokes are currentColor (opaque in a
 * mask), so the line colour comes from the design tokens in CSS, never from this file.
 */
export function wallTile(seed = 12): string {
  const paths = wallPaths(seed)
    .map((d) => `<path d="${d}"/>`)
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
    `<filter id="k" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>` +
    `<g filter="url(#k)">${paths}</g></svg>`
  );
}

export const wallTileUrl = (seed = 12): string =>
  `url("data:image/svg+xml,${encodeURIComponent(wallTile(seed))}")`;
