import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CREDITS } from '../src/lib/credits';

// Every picture on the site shows who made it (Çağan, 11/12/2026).
const dir = fileURLToPath(new URL('../src/assets/gorseller/', import.meta.url));
const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp|avif)$/i.test(f));

describe('image credits', () => {
  it.each(files)('%s has a credit', (file) => {
    const name = file.replace(/\.[a-z]+$/i, '');
    const c = CREDITS[name];
    expect(c, `${name}: src/lib/credits.ts'e yapanı ekle`).toBeDefined();
    expect(c!.author.trim()).not.toBe('');
    expect(c!.url).toMatch(/^https:\/\//);
  });
});
