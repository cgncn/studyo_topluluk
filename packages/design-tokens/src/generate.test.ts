import { describe, expect, it } from 'vitest';
import { generate } from './generate.ts';

describe('generate', () => {
  it('produces empty but valid outputs for an empty tokens file', () => {
    const out = generate({});
    expect(out.tokensCss).toContain(':root {\n}');
    expect(out.themeCss).toContain('@theme {\n}');
    expect(out.tokensTs).toContain('export const tokens = {\n} as const;');
  });

  it('maps light and dark values to CSS variables and the Tailwind theme', () => {
    const out = generate({
      color: { tokens: [{ name: 'ink', value: { light: '#111111', dark: '#eeeeee' } }] },
      spacing: { tokens: [{ name: 'space-4', value: '4px' }] },
      type: { families: { display: 'Montserrat' } },
    });
    expect(out.tokensCss).toContain('--st-ink: #111111;');
    expect(out.tokensCss).toContain("[data-theme='dark'] {\n  --st-ink: #eeeeee;");
    expect(out.tokensCss).toContain('--st-space-4: 4px;');
    expect(out.themeCss).toContain('--color-ink: var(--st-ink);');
    expect(out.themeCss).toContain('--font-display: var(--st-font-display);');
    expect(out.tokensTs).toContain('"ink": "var(--st-ink)"');
  });

  it('changes the output when tokens change', () => {
    const a = generate({ color: { tokens: [{ name: 'brand', value: '#000000' }] } });
    const b = generate({ color: { tokens: [{ name: 'brand', value: '#ffffff' }] } });
    expect(a.tokensCss).not.toBe(b.tokensCss);
  });
});
