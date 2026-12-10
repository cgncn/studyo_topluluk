// @vitest-environment jsdom
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { withErrorBoundary } from '../src/islands/ErrorBoundary';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function mount(node: React.ReactNode) {
  const host = document.createElement('div');
  const root = createRoot(host, { onCaughtError: () => {} });
  act(() => root.render(node));
  return host;
}

afterEach(() => vi.restoreAllMocks());

describe('island error boundary', () => {
  it('renders the island with its props when nothing fails', () => {
    const Island = withErrorBoundary(({ name }: { name: string }) => <p>Merhaba {name}</p>);

    expect(mount(<Island name="Ada" />).textContent).toBe('Merhaba Ada');
  });

  it('shows a message and a reload button instead of an empty island', () => {
    const Island = withErrorBoundary((): never => {
      throw new Error('boom');
    });

    const host = mount(<Island />);

    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Bir şeyler ters gitti.');
    expect(host.querySelector('button')?.textContent).toBe('Sayfayı yenile');
    expect(host.textContent).not.toContain('boom');
  });

  it('wraps every island that a page mounts', () => {
    const src = join(import.meta.dirname, '../src');
    const islands = new Set<string>();
    for (const file of readdirSync(join(src, 'pages'), { recursive: true }) as string[]) {
      if (!file.endsWith('.astro')) continue;
      const page = readFileSync(join(src, 'pages', file), 'utf8');
      for (const [, name] of page.matchAll(/import \w+ from '[./]*islands\/(\w+)'/g)) {
        islands.add(name!);
      }
    }

    expect(islands.size).toBeGreaterThan(0);
    const bare = [...islands].filter(
      (name) =>
        !/export default withErrorBoundary\(/.test(
          readFileSync(join(src, 'islands', `${name}.tsx`), 'utf8'),
        ),
    );
    expect(bare).toEqual([]);
  });
});
