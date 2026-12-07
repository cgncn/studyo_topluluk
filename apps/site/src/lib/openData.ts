import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { OPEN_DATASETS, type OpenDataset } from '@topluluk/shared';

export interface PublishedDataset extends OpenDataset {
  rows: number | null;
  sizes: { json: number; csv: number } | null;
}

/** The files the nightly export wrote into public/data; missing files read as "not produced yet". */
export function publishedDatasets(dir = resolve(process.cwd(), 'public/data')): PublishedDataset[] {
  return OPEN_DATASETS.map((d) => {
    const json = resolve(dir, `${d.file}.json`);
    const csv = resolve(dir, `${d.file}.csv`);
    if (!existsSync(json) || !existsSync(csv)) return { ...d, rows: null, sizes: null };
    const rows = (JSON.parse(readFileSync(json, 'utf8')) as unknown[]).length;
    return { ...d, rows, sizes: { json: statSync(json).size, csv: statSync(csv).size } };
  });
}

export const kilobytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
