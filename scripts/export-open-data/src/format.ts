import { FORBIDDEN_COLUMNS, type OpenDataset } from '@topluluk/shared';

type Row = Record<string, unknown>;

/** Keeps only the described columns, in the described order. */
export function project(dataset: OpenDataset, rows: Row[]): Row[] {
  return rows.map((row) =>
    Object.fromEntries(dataset.columns.map((c) => [c.name, row[c.name] ?? null])),
  );
}

/** Throws when a dataset describes a column that must stay private. */
export function assertNoPersonalColumns(datasets: readonly OpenDataset[]): void {
  for (const d of datasets)
    for (const c of d.columns)
      if ((FORBIDDEN_COLUMNS as readonly string[]).includes(c.name))
        throw new Error(`${d.file}: column ${c.name} must not be published`);
}

function cell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let text = typeof value === 'object' ? JSON.stringify(value) : String(value);
  // Spreadsheet programs run cells that start with these as formulas.
  if (/^[=+\-@\t\r]/.test(text) && typeof value === 'string') text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** RFC 4180 CSV with a header row and CRLF line endings. */
export function toCsv(dataset: OpenDataset, rows: Row[]): string {
  const header = dataset.columns.map((c) => c.name).join(',');
  const lines = rows.map((r) => dataset.columns.map((c) => cell(r[c.name])).join(','));
  return [header, ...lines].join('\r\n') + '\r\n';
}

export const toJson = (rows: Row[]): string => JSON.stringify(rows, null, 2) + '\n';
