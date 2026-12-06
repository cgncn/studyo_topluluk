import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import type * as React from 'react';
import { afterEach, expect } from 'vitest';

afterEach(cleanup);

/**
 * Renders the element and fails on any axe-core violation. Colour contrast is not computed in
 * jsdom; contrast is covered by the token tests in packages/design-tokens.
 */
export async function renderAccessible(ui: React.ReactElement) {
  const result = render(ui);
  const report = await axe.run(result.container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  const summary = report.violations.map(
    (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.html).join(' | ')})`,
  );
  expect(summary).toEqual([]);
  return result;
}
