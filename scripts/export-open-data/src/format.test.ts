import { OPEN_DATASETS, type OpenDataset } from '@topluluk/shared';
import { describe, expect, it } from 'vitest';
import { assertNoPersonalColumns, project, toCsv } from './format';

const ds: OpenDataset = {
  file: 't',
  view: 'v',
  title: 'T',
  description: '',
  order: 'a',
  columns: [
    { name: 'a', description: '' },
    { name: 'b', description: '' },
  ],
};

describe('open data format', () => {
  it('drops columns that are not described', () => {
    expect(project(ds, [{ a: 1, b: 2, secret: 'x' }])).toEqual([{ a: 1, b: 2 }]);
  });

  it('quotes CSV cells and neutralises formulas', () => {
    const csv = toCsv(ds, [
      { a: 'Örnek, "A"', b: '=HYPERLINK("x")' },
      { a: null, b: 3 },
    ]);
    expect(csv).toBe('a,b\r\n"Örnek, ""A""","\'=HYPERLINK(""x"")"\r\n,3\r\n');
  });

  it('never describes a personal column', () => {
    expect(() => assertNoPersonalColumns(OPEN_DATASETS)).not.toThrow();
    expect(() =>
      assertNoPersonalColumns([{ ...ds, columns: [{ name: 'email', description: '' }] }]),
    ).toThrow(/email/);
  });
});
