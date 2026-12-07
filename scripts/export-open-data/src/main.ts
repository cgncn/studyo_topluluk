import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { OPEN_DATASETS } from '@topluluk/shared';
import { assertNoPersonalColumns, project, toCsv, toJson } from './format';

/**
 * Writes apps/site/public/data/<file>.json and .csv from the public_* views (plan K6).
 * Reads with the publishable key only; there is no service-role path in this script.
 */
const url = process.env.PUBLIC_SUPABASE_URL;
const key = process.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_PUBLISHABLE_KEY are required.');
  process.exit(1);
}
if (!key.startsWith('sb_publishable_')) {
  console.error('Only a publishable key may be used for the open data export.');
  process.exit(1);
}

assertNoPersonalColumns(OPEN_DATASETS);
const db = createClient(url, key, { auth: { persistSession: false } });
const out = resolve(import.meta.dirname, '../../../apps/site/public/data');
await mkdir(out, { recursive: true });

for (const dataset of OPEN_DATASETS) {
  const { data, error } = await db
    .from(dataset.view)
    .select(dataset.columns.map((c) => c.name).join(','))
    .order(dataset.order);
  if (error) throw new Error(`${dataset.view}: ${error.message}`);
  const rows = project(dataset, (data ?? []) as unknown as Record<string, unknown>[]);
  await writeFile(resolve(out, `${dataset.file}.json`), toJson(rows));
  await writeFile(resolve(out, `${dataset.file}.csv`), toCsv(dataset, rows));
  console.log(`${dataset.file}: ${rows.length} rows`);
}
