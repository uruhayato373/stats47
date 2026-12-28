#!/usr/bin/env tsx
/**
 * 市区町村の農業経営体・漁業経営体を e-Stat から取り、`app/city-producers/<市区町村>.json` を作る。
 *
 * - 農業: 2020年農林業センサス 確報 第1巻 都道府県別統計書「農業経営体数」(県ごとに 1 表・47 表)
 * - 漁業: 2023年漁業センサス 経営組織別経営体数 0002144750 (海面漁業)
 *
 * 地域は名前だけなので、市区町村の和が県の計と 47 県すべてで一致したときだけ書く。
 * 実行: npx tsx packages/ranking/src/scripts/ingest-city-producers.ts [--output-root .local/r2]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildMunicipalityEntityPolicy, PREFECTURE_AREA_CODES } from '@stats47/area';
import { createEstatIngestClient, createEstatRequestClient } from '@stats47/estat-api/ingest';

import { buildCityProducerRows, type ProducerSourceRow } from '../municipalities/build-city-producers';
import { parseCityProducersSnapshot } from '../repositories/schemas/city-producers.schema';
import { cityProducersKeyPath } from '../types/city-producers';

const REPO_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const FARM_YEAR = '2020';
const FARM_TABLE_TITLE = '農業経営体（総数） １　農業経営体数';
const FISH_TABLE = '0002144750';
const FISH_YEAR = '2023';
/** 2 つの統計で同じ番号: 1001 = 計、1002 = 個人経営体 */
const TOTAL = '1001';
const INDIVIDUAL = '1002';

const client = createEstatIngestClient();
const asArray = <T>(value: T | T[] | undefined): T[] => (value === undefined ? [] : Array.isArray(value) ? value : [value]);

interface ListedTable {
  '@id': string;
  STATISTICS_NAME: string;
  TITLE: string | { $: string };
}

/** 県別統計書の表は県ごとに ID が違うので、一覧から表題で選ぶ。 */
async function listFarmTables(): Promise<string[]> {
  const response = await createEstatRequestClient()('GET_STATS_LIST', {
    statsCode: '00500209',
    searchWord: '農業経営体数 AND 都道府県別統計書',
    surveyYears: FARM_YEAR,
    limit: 1000,
  });
  const list = response.GET_STATS_LIST as { DATALIST_INF?: { TABLE_INF?: ListedTable | ListedTable[] } } | undefined;
  const tables = asArray(list?.DATALIST_INF?.TABLE_INF).filter(
    (table) => (typeof table.TITLE === 'string' ? table.TITLE : table.TITLE.$) === FARM_TABLE_TITLE
  );
  if (tables.length !== PREFECTURE_AREA_CODES.length) throw new Error(`expected one farm table per prefecture: ${tables.length}`);
  return tables.map((table) => table['@id']);
}

async function fetchProducers(statsDataId: string): Promise<ProducerSourceRow[]> {
  const { response } = await client.fetchAll({ statsDataId, cdCat02: `${TOTAL},${INDIVIDUAL}` });
  const data = response?.GET_STATS_DATA.STATISTICAL_DATA;
  if (!data) throw new Error(`no rows: ${statsDataId}`);
  const areas = asArray(data.CLASS_INF.CLASS_OBJ).find((axis) => axis['@id'] === 'cat01');
  const names = new Map(asArray(areas?.CLASS).map((item) => [item['@code'], item['@name']]));
  const rows = new Map<string, ProducerSourceRow>();
  for (const value of asArray(data.DATA_INF.VALUE) as unknown as Array<Record<string, string>>) {
    const areaName = names.get(value['@cat01']!);
    if (!areaName) throw new Error(`unknown area in ${statsDataId}: ${value['@cat01']}`);
    const row = rows.get(value['@cat01']!) ?? { areaName, total: 0, individual: 0 };
    // 「-」は該当なし = 0。秘匿 (x) は漁業集落などの細かい行だけにある。市区町村の行にあれば県の計と合わずに止まる
    const count = Number(value.$);
    if (value['@cat02'] === TOTAL) row.total = Number.isInteger(count) ? count : 0;
    else row.individual = Number.isInteger(count) ? count : 0;
    rows.set(value['@cat01']!, row);
  }
  return [...rows.values()];
}

async function main(): Promise<void> {
  const index = process.argv.indexOf('--output-root');
  const outputRoot = path.resolve(index >= 0 ? process.argv[index + 1]! : path.join(REPO_ROOT, '.local', 'r2'));
  const { entities } = buildMunicipalityEntityPolicy();
  const [farmRows, fishRows] = await Promise.all([
    listFarmTables().then((ids) => Promise.all(ids.map(fetchProducers))),
    fetchProducers(FISH_TABLE),
  ]);
  const farming = buildCityProducerRows(entities, farmRows.flat(), FARM_YEAR);
  const fishing = buildCityProducerRows(entities, fishRows, FISH_YEAR);

  await mkdir(path.join(outputRoot, 'app', 'city-producers'), { recursive: true });
  let written = 0;
  for (const entity of entities) {
    if (entity.disposition !== 'publishable') continue;
    const snapshot = parseCityProducersSnapshot({
      schemaVersion: 1,
      areaCode: entity.code,
      farming: farming.get(entity.code) ?? null,
      fishing: fishing.get(entity.code) ?? null,
    });
    await writeFile(path.join(outputRoot, ...cityProducersKeyPath(entity.code).split('/')), JSON.stringify(snapshot), 'utf8');
    written++;
  }
  console.log(JSON.stringify({ outputRoot, cities: written, farming: farming.size, fishing: fishing.size }));
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
