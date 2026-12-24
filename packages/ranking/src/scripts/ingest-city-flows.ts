#!/usr/bin/env tsx
/**
 * 市区町村の通勤と引っ越しの相手先を e-Stat から取り、`app/city-flow/<市区町村>.json` を作る。
 *
 * - 通勤: 国勢調査 2020 従業地・通学地集計 0003454524 (常住地 × 従業地。就業者だけ)
 * - 引っ越し: 住民基本台帳人口移動報告 2025 参考表 0004044330 (転入元)・0004044331 (転出先)
 *
 * 通勤は、相手先の和が原表の「(再掲)流出人口」と全市区町村で一致することを確かめ、1 つでも違えば書かない。
 * 実行: npx tsx packages/ranking/src/scripts/ingest-city-flows.ts [--output-root .local/r2]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildMunicipalityEntityPolicy, NATIONAL_AREA_CODE } from '@stats47/area';
import { createEstatIngestClient } from '@stats47/estat-api/ingest';

import { buildCityFlowDirection, toCityFlowSection, type CityFlowPair } from '../municipalities/build-city-flows';
import { parseCityFlowSnapshot } from '../repositories/schemas/city-flow.schema';
import { cityFlowKeyPath } from '../types/city-flow';

const REPO_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const COMMUTE_TABLE = '0003454524';
const COMMUTE_YEAR = '2020';
const MIGRATION_IN_TABLE = '0004044330';
const MIGRATION_OUT_TABLE = '0004044331';
const MIGRATION_YEAR = '2025';
/** 表の地域階層。4 = 市 (政令指定都市・東京 23 区を含む)、6 = 町村。5 (政令指定都市の区) は使わない */
const CITY_LEVELS = ['4', '6'];
const MIGRATION_ALL_AREAS = '00005';

type Row = Record<string, string | undefined>;
const client = createEstatIngestClient();

async function fetchRows(params: Parameters<typeof client.fetchAll>[0], yearCode: string): Promise<Row[]> {
  const { response } = await client.fetchAll(params);
  const value = response?.GET_STATS_DATA.STATISTICAL_DATA.DATA_INF.VALUE;
  const rows = (Array.isArray(value) ? value : value ? [value] : []) as unknown as Row[];
  if (rows.length === 0) throw new Error(`no rows: ${params.statsDataId}`);
  if (rows.some((row) => !row['@time']?.startsWith(yearCode))) throw new Error(`unexpected year in ${params.statsDataId}`);
  return rows;
}

/** 「-」は該当なし = 0。それ以外の記号は意味を決めていないので止める。 */
function count(row: Row): number {
  const raw = row.$ ?? '';
  if (raw === '-') return 0;
  const value = Number(raw);
  if (raw === '' || !Number.isInteger(value) || value < 0) throw new Error(`unexpected value: ${JSON.stringify(row)}`);
  return value;
}

async function fetchCommute(): Promise<{ inflow: CityFlowPair[]; outflow: CityFlowPair[]; reportedOutflow: Map<string, number> }> {
  const base = { statsDataId: COMMUTE_TABLE, cdCat01: '0', cdCat04: '11' };
  const [reported, ...parts] = await Promise.all([
    Promise.all(CITY_LEVELS.map((lvArea) => fetchRows({ ...base, cdCat02: 'R1', cdCat03: NATIONAL_AREA_CODE, lvArea }, COMMUTE_YEAR))),
    ...CITY_LEVELS.flatMap((lvArea) =>
      CITY_LEVELS.map((lvCat03) => fetchRows({ ...base, cdCat02: '02', lvArea, lvCat03 }, COMMUTE_YEAR))
    ),
  ]);
  const inflow: CityFlowPair[] = [];
  const outflow: CityFlowPair[] = [];
  for (const row of parts.flat()) {
    const home = row['@area']!;
    const work = row['@cat03']!;
    const value = count(row);
    if (home === work || value === 0) continue;
    outflow.push({ focus: home, partner: work, value });
    inflow.push({ focus: work, partner: home, value });
  }
  return { inflow, outflow, reportedOutflow: new Map(reported.flat().map((row) => [row['@area']!, count(row)])) };
}

async function fetchMigration(statsDataId: string, focusKey: '@cat01' | '@area', partnerKey: '@cat01' | '@area') {
  const pairs: CityFlowPair[] = [];
  const totals = new Map<string, number>();
  const own = new Map<string, number>();
  for (const row of await fetchRows({ statsDataId, cdCat02: '60000' }, MIGRATION_YEAR)) {
    const focus = row[focusKey]!;
    const partner = row[partnerKey]!;
    const value = count(row);
    if (partner === MIGRATION_ALL_AREAS) totals.set(focus, value);
    // 政令指定都市は、市の中の区から区への引っ越しが自分自身との組として総数に入っている
    else if (partner === focus) own.set(focus, value);
    else pairs.push({ focus, partner, value });
  }
  for (const [focus, value] of own) totals.set(focus, (totals.get(focus) ?? 0) - value);
  return { pairs, totals };
}

async function main(): Promise<void> {
  const index = process.argv.indexOf('--output-root');
  const outputRoot = path.resolve(index >= 0 ? process.argv[index + 1]! : path.join(REPO_ROOT, '.local', 'r2'));
  const { entities } = buildMunicipalityEntityPolicy();
  const publishable = entities.filter((entity) => entity.disposition === 'publishable');
  const publishableCodes = new Set(publishable.map((entity) => entity.code));

  const [commute, moveIn, moveOut] = await Promise.all([
    fetchCommute(),
    fetchMigration(MIGRATION_IN_TABLE, '@cat01', '@area'),
    fetchMigration(MIGRATION_OUT_TABLE, '@area', '@cat01'),
  ]);

  const sumByFocus = (pairs: readonly CityFlowPair[]) => {
    const totals = new Map<string, number>();
    for (const { focus, partner, value } of pairs) if (publishableCodes.has(partner)) totals.set(focus, (totals.get(focus) ?? 0) + value);
    return totals;
  };
  const commuteOut = sumByFocus(commute.outflow);
  const commuteIn = sumByFocus(commute.inflow);
  const mismatched = publishable.filter(({ code }) => (commuteOut.get(code) ?? 0) !== (commute.reportedOutflow.get(code) ?? 0));
  if (mismatched.length > 0) {
    const sample = mismatched.slice(0, 5).map(({ code }) => `${code} ${commuteOut.get(code)} != ${commute.reportedOutflow.get(code)}`);
    throw new Error(`commute partners do not add up to the reported outflow: ${mismatched.length} cities (${sample.join(', ')})`);
  }
  const lacking = publishable.filter(({ code }) => !moveIn.totals.has(code) || !moveOut.totals.has(code));
  if (lacking.length > 0) throw new Error(`cities without migration totals: ${lacking.map(({ code }) => code).join(', ')}`);

  const commuteInflow = buildCityFlowDirection({ entities, pairs: commute.inflow, totals: commuteIn });
  const commuteOutflow = buildCityFlowDirection({ entities, pairs: commute.outflow, totals: commuteOut });
  const migrationInflow = buildCityFlowDirection({ entities, pairs: moveIn.pairs, totals: moveIn.totals });
  const migrationOutflow = buildCityFlowDirection({ entities, pairs: moveOut.pairs, totals: moveOut.totals });

  await mkdir(path.join(outputRoot, 'app', 'city-flow'), { recursive: true });
  let withCommute = 0;
  let withMigration = 0;
  for (const { code } of publishable) {
    const snapshot = parseCityFlowSnapshot({
      schemaVersion: 1,
      areaCode: code,
      commute: toCityFlowSection(COMMUTE_YEAR, commuteInflow.get(code), commuteOutflow.get(code)),
      migration: toCityFlowSection(MIGRATION_YEAR, migrationInflow.get(code), migrationOutflow.get(code)),
    });
    if (snapshot.commute) withCommute++;
    if (snapshot.migration) withMigration++;
    await writeFile(path.join(outputRoot, ...cityFlowKeyPath(code).split('/')), JSON.stringify(snapshot), 'utf8');
  }
  console.log(JSON.stringify({ outputRoot, cities: publishable.length, withCommute, withMigration, commutePairs: commute.outflow.length }));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
