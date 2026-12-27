#!/usr/bin/env tsx
/**
 * 市区町村ページの「施設までの距離と土地の条件」 (`app/city-access/<市区町村>.json`) を作る。
 * 地図の計算はしない。計算は packages/gis/src/geo-analysis/growth/ が持ち、ここは検算を通った記事の data/evidence を組み替えるだけ。
 * 読む先は手元の原稿 (contents/blog/<slug>)。公開して原稿が消えたあとは、公開 R2 の同じ記事から読む。R2 には書かない。
 * 実行: npx tsx packages/ranking/src/scripts/build-city-access.ts [--output-root .local/r2]
 */
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { SITE } from '@stats47/types';
import { parse } from 'csv-parse/sync';

import { datasetPath } from '../../../../config/datasets.mjs';
import { buildCityAccess, type CityAccessSource } from '../municipalities/build-city-access';
import { parseCityAccessSnapshot } from '../repositories/schemas/city-access.schema';
import { cityAccessKeyPath } from '../types/city-access';

const REPO_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const MIN_CITIES = 1_400;

async function read(slug: string, file: string): Promise<string> {
  const relative = `${slug}/data/evidence/${file}`;
  const local = path.join(REPO_ROOT, 'contents/blog', relative);
  if (existsSync(local)) return readFileSync(local, 'utf8');
  const url = `${SITE.r2PublicBaseUrl}/app/blog/${relative}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`);
  return response.text();
}
const table = async (slug: string, file: string) => parse(await read(slug, file), { columns: true }) as Record<string, string>[];

/** 空港の正式名に、台帳の通称を括弧で添える (例: 東京国際空港（羽田空港）)。空港の県別ページと同じ台帳を読む。 */
function withCommonName(rows: Record<string, string>[]): Record<string, string>[] {
  const ledger = JSON.parse(readFileSync(path.join(REPO_ROOT, datasetPath('geo.infra-history-networks')), 'utf8')) as { networks: { key: string; commonNames?: Record<string, string> }[] };
  const names = ledger.networks.find((network) => network.key === 'airport')?.commonNames ?? {};
  return rows.map((row) => (names[row.facility!] ? { ...row, facility: `${row.facility}（${names[row.facility!]}）` } : row));
}

async function source(slug: string, nationalKey: string, withNearest = false): Promise<CityAccessSource> {
  const conservation = JSON.parse(await read(slug, 'conservation.json')) as { status: string };
  if (conservation.status !== 'PASS') throw new Error(`${slug}: 検算が PASS でない`);
  const { national } = JSON.parse(await read(slug, 'summary.json')) as { national: Record<string, number> };
  return {
    cities: await table(slug, 'municipalities.csv'),
    national: national[nationalKey]!,
    ...(withNearest ? { nearest: await table(slug, 'nearest-municipalities.csv') } : {}),
  };
}

async function main(): Promise<void> {
  const index = process.argv.indexOf('--output-root');
  const outputRoot = path.resolve(index >= 0 ? process.argv[index + 1]! : path.join(REPO_ROOT, '.local', 'r2'));
  const airport = await source('geo-airport-distance-prefectures', 'meanKm', true);
  const snapshots = buildCityAccess(
    {
      station: await source('geo-railway-station-distance-prefectures', 'meanKm'),
      highSchool: await source('geo-high-school-distance-prefectures', 'meanKm'),
      hospital: await source('geo-large-hospital-distance-prefectures', 'meanKm'),
      shinkansen: await source('geo-shinkansen-distance-prefectures', 'meanKm', true),
      airport: { ...airport, nearest: withCommonName([...airport.nearest!]) },
      capital: await source('geo-prefectural-capital-distance', 'meanKm'),
    },
    {
      flood: { ...(await source('geo-flood-zone-population-municipalities', 'inPct2020')), column: 'inPct2020' },
      embankment: { ...(await source('geo-embankment-population-prefectures', 'sharePct2020')), column: 'sharePct2020' },
    }
  );
  if (snapshots.size < MIN_CITIES) throw new Error(`市区町村が ${snapshots.size} しかない`);
  await mkdir(path.join(outputRoot, 'app', 'city-access'), { recursive: true });
  for (const [code, snapshot] of snapshots)
    await writeFile(path.join(outputRoot, ...cityAccessKeyPath(code).split('/')), JSON.stringify(parseCityAccessSnapshot(snapshot)), 'utf8');
  const count = (test: (s: typeof snapshots extends Map<string, infer S> ? S : never) => boolean) => [...snapshots.values()].filter(test).length;
  console.log(JSON.stringify({ outputRoot, cities: snapshots.size, withAllDistances: count((s) => s.distances.length === 6), withFlood: count((s) => s.zones.some((z) => z.zone === 'flood')) }));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
