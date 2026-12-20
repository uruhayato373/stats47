#!/usr/bin/env tsx
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildMunicipalityEntityPolicy, to2DigitPrefCode } from '@stats47/area';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '@stats47/r2-storage/keys';

import { buildCityFinanceTrend, type CityFinanceObservationRow } from '../municipalities/build-city-finance-trend';
import { parseCityFinanceTrendSnapshot } from '../repositories/schemas/municipality-ranking.schemas';
import { CITY_FINANCE_TREND_METRIC_KEYS, cityFinanceTrendKeyPath, type CityFinanceTrendMetricKey } from '../types/city-finance-trend';
import { fetchCitiesPayload } from './generate-municipality-ranking';

/**
 * 市区町村の財政のページの推移 (`<県>/cities/local-finance-trend.json`) を生成する。
 *
 * 値は照合して取り込んだ市区町村の財政 5 指標の観測値 (R2 の観測値 cities.json) だけから作る。
 * 市町村類型は、サイトが同梱する決算カードの写し (`apps/web/public/finance-cards/cities/<県>.json` の `type`) から、
 * 団体の名前で引く。取るのは類型の名前だけで、写しの数値は読まない (照合していない値を画面に出さない)。
 * 類型の名前を引けない団体は、類型の中央値の線を出さない。
 * 中央値の母集団と書き出す団体は、公開対象の市区町村 (市区町村の台帳の `publishable`) だけにする。
 * 東京の「特別区部」の集約行や政令指定都市の行政区は、個別の団体ではないので入れない。
 *
 * 使い方: npx tsx packages/ranking/src/scripts/generate-city-finance-trend.ts [--source-base <URL>] [--output-root <dir>] [--types-dir <dir>]
 */
const REPO_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const DEFAULT_TYPES_DIR = path.join(REPO_ROOT, 'apps', 'web', 'public', 'finance-cards', 'cities');
const MAX_SNAPSHOT_BYTES = 256 * 1024;
/** 市区町村のうち類型を引けなくてよい団体の割合の上限。これを超えたら名前の突き合わせが壊れているので止める */
const MAX_UNTYPED_RATIO = 0.02;

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

/** 名前の表記ゆれ (ケ/ヶ・梼/檮) を寄せる。`ingest-settlement-card.mjs` の nameKey と同じ規則 */
const normalizeName = (name: string): string => name.replace(/\s/g, '').replace(/ヶ/g, 'ケ').replace(/檮/g, '梼');

/** cities.json の areaName は「北海道 札幌市」の形。県名を外した団体名を返す */
const cityNameOf = (areaName: string): string => areaName.replace(/^\S+\s/, '');

async function readTypeIndex(typesDir: string): Promise<Map<string, string>> {
  const index = new Map<string, string>();
  for (const file of (await readdir(typesDir)).filter((name) => /^\d{2}\.json$/.test(name))) {
    const prefix = file.replace(/\.json$/, '');
    const cities = JSON.parse(await readFile(path.join(typesDir, file), 'utf8')) as Record<string, { type?: string }>;
    for (const [name, record] of Object.entries(cities)) {
      if (record.type) index.set(`${prefix}|${normalizeName(name)}`, record.type);
    }
  }
  return index;
}

async function main(): Promise<void> {
  const sourceBase = (argValue('--source-base') ?? process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN).replace(/\/$/, '');
  const outputRoot = path.resolve(argValue('--output-root') ?? path.join(REPO_ROOT, '.local', 'r2'));
  const typesDir = path.resolve(argValue('--types-dir') ?? DEFAULT_TYPES_DIR);

  const publishable = new Set(
    buildMunicipalityEntityPolicy()
      .entities.filter((entity) => entity.disposition === 'publishable')
      .map((entity) => entity.code)
  );
  const payloads = await Promise.all(
    CITY_FINANCE_TREND_METRIC_KEYS.map(async (key) => {
      const payload = (await fetchCitiesPayload(`${sourceBase}/${statsR2Key(key, 'city')}`)) as {
        rows: Array<CityFinanceObservationRow & { areaName: string }>;
      };
      return [key, payload.rows.filter((row) => publishable.has(row.areaCode))] as const;
    })
  );
  const observations = {} as Record<CityFinanceTrendMetricKey, CityFinanceObservationRow[]>;
  for (const [key, rows] of payloads) observations[key] = rows;

  // 値のある団体の名前から、類型を引く
  const typeIndex = await readTypeIndex(typesDir);
  const namesByCode = new Map<string, string>();
  for (const [, rows] of payloads) {
    for (const row of rows) if (row.value !== null) namesByCode.set(row.areaCode, row.areaName);
  }
  const typeByCode = new Map<string, string>();
  for (const [code, areaName] of namesByCode) {
    const type = typeIndex.get(`${to2DigitPrefCode(code)}|${normalizeName(cityNameOf(areaName))}`);
    if (type) typeByCode.set(code, type);
  }
  const untyped = namesByCode.size - typeByCode.size;
  if (untyped / namesByCode.size > MAX_UNTYPED_RATIO) {
    throw new Error(`市町村類型を引けない団体が多すぎる: ${untyped} / ${namesByCode.size} (${typesDir})`);
  }

  const snapshots = buildCityFinanceTrend({ observations, typeByCode });
  if (snapshots.size === 0) throw new Error('市区町村の財政の推移を 1 県も作れなかった');

  let largest = 0;
  for (const snapshot of snapshots.values()) {
    const body = JSON.stringify(parseCityFinanceTrendSnapshot(snapshot));
    const bytes = Buffer.byteLength(body);
    if (bytes > MAX_SNAPSHOT_BYTES) throw new Error(`city finance trend exceeds ${MAX_SNAPSHOT_BYTES} bytes: ${snapshot.prefectureCode} ${bytes}`);
    largest = Math.max(largest, bytes);
    const target = path.join(outputRoot, ...cityFinanceTrendKeyPath(snapshot.prefectureCode).split('/'));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, body, 'utf8');
  }

  console.log(JSON.stringify({ outputRoot, prefectures: snapshots.size, cities: namesByCode.size, untypedCities: untyped, largestBytes: largest }, null, 2));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
