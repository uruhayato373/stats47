#!/usr/bin/env node
/**
 * 農水省「平成10年度以降の都道府県別自給率の推移」のカロリーベースから food-self-sufficiency-rate-calorie の年度系列を作る。
 *
 * ingest-metric.mjs は単年の新しい指標用なので、公開中の指標の取得元を差し替えて多年の系列を作るこの指標は別に持つ。
 * 原本は非公開 R2 の写し (open-data-source-archive.yml) を SHA-256 で照合して復元し、取得定義の 2 表
 * (calorie-confirmed・calorie-provisional) に正規化する。概算値の年度は指標の source.config.provisionalYears と
 * 一致しなければ書かない。公開中の値 (差し替え前は社会・人口統計体系 I3301) と重なる年度は全県で一致しなければ書かない。
 *
 * 手元: node --import tsx packages/ops/src/open-data/ingest-food-self-sufficiency.mjs --local-source [--write-local] --out <report>
 * CI:   external-metric-ingest.yml (ingest: food-self-sufficiency)。このスクリプトは R2 を読むだけ。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { writeStatsValues } from '../data/lib/stats-values-writer.mjs';
import { localKey } from './lib/archive.mjs';
import { ROOT, assertPublishable, loadCatalog, sha256, writeJson } from './lib/contracts.mjs';
import { prepareTable, privateReadStore } from './ingest-metric.mjs';

const { buildRecipe } = requireTs('../../../data-configs/src/recipe.ts', import.meta.url);
const { parseStatsValuesPayload } = requireTs('../../../stats-r2/src/schemas.ts', import.meta.url);

export const METRIC_KEY = 'food-self-sufficiency-rate-calorie';
const BASIS = 'カロリーベース';
const TABLES = [
  { table: 'calorie-confirmed', estimate: '確定値' },
  { table: 'calorie-provisional', estimate: '概算値' },
];

/** 正規化表 2 つから、指標定義の年度の範囲の 47 県の行を作る。欠測・重複・概算値の年度の食い違いは落とす。 */
export function buildFoodRows({ config, tables }) {
  assert.equal(config?.source.kind, 'external', 'metric source must be external');
  const { openData } = config.source.config.provenance ?? {};
  const { from, to } = config.years;
  assert.ok(Number.isInteger(from) && Number.isInteger(to) && from <= to, 'config.years must be {from,to}');
  assert.equal(config.yearFormat, 'fiscal');
  const names = new Map(PREFECTURES.map((p) => [p.prefCode, p.prefName]));
  const rows = [];
  const seen = new Set();
  const provisional = new Set();
  for (const { table: id, estimate } of TABLES) {
    const table = tables[id];
    assert.ok(table, `missing normalized table ${id}`);
    assert.equal(table.datasetId, openData?.datasetId, `${id}: datasetId mismatch`);
    assert.equal(table.version, openData?.version, `${id}: version mismatch`);
    assert.equal(table.table, id);
    for (const row of table.rows) {
      if (row.areaLevel !== 'prefecture') continue;
      assert.equal(row.dims.basis, BASIS, `${id}: unexpected basis ${row.dims.basis}`);
      assert.equal(row.dims.estimate, estimate, `${id}: unexpected estimate ${row.dims.estimate}`);
      assert.match(row.time, /^\d{4}$/);
      if (Number(row.time) < from || Number(row.time) > to) continue;
      assert.equal(row.unit, config.unit, `${id}: unit mismatch`);
      assert.ok(Number.isFinite(row.value), `${id}: non-finite value`);
      const areaName = names.get(row.areaCode);
      assert.ok(areaName, `${id}: unknown prefecture ${row.areaCode}`);
      const identity = `${row.time}:${row.areaCode}`;
      assert.ok(!seen.has(identity), `duplicate observation ${identity}`);
      seen.add(identity);
      if (estimate === '概算値') provisional.add(row.time);
      rows.push({ areaCode: row.areaCode, areaName, yearCode: row.time, value: row.value });
    }
  }
  for (let year = from; year <= to; year++) {
    const count = rows.filter((r) => r.yearCode === String(year)).length;
    assert.equal(count, PREFECTURES.length, `${year}: ${count} prefectures`);
  }
  assert.deepEqual([...provisional].sort(), [...(config.source.config.provisionalYears ?? [])].sort(), 'provisionalYears mismatch with the source table');
  return rows;
}

/** 公開中の値は 1 つも落とさず、同じ年度・県の値を変えない。比べた行数を返す。 */
export function assertMatchesPublished(rows, published) {
  assert.equal(published?.metricKey, METRIC_KEY, 'published metricKey mismatch');
  const next = new Map(rows.map((r) => [`${r.yearCode}:${r.areaCode}`, r.value]));
  const compared = published.rows.filter((r) => r.value !== null);
  assert.ok(compared.length > 0, 'published values are empty');
  const differences = compared.filter((r) => next.get(`${r.yearCode}:${r.areaCode}`) !== r.value);
  assert.equal(differences.length, 0, `${differences.length} published values differ: ${differences.slice(0, 5)
    .map((r) => `${r.yearCode} ${r.areaName} published=${r.value} source=${next.get(`${r.yearCode}:${r.areaCode}`)}`).join(' / ')}`);
  return compared.length;
}

export async function ingestFoodSelfSufficiency({ config, root = ROOT, localSource = false, writeLocal = false, out, store,
  readPublic = async (key) => {
    const response = await fetch(`${process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN}/${key}`, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `Public values HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  }, now = () => new Date().toISOString() }) {
  const catalog = loadCatalog(root);
  const { openData } = config.source.config.provenance ?? {};
  const dataset = catalog.datasets.find((d) => d.id === openData?.datasetId);
  assert.ok(dataset, 'dataset not registered');
  assertPublishable(dataset);
  const recipe = catalog.recipes.find((r) => r.datasetId === dataset.id);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'food-self-sufficiency-'));
  try {
    const candidate = { datasetId: dataset.id, table: TABLES[0].table, slice: { version: openData.version } };
    const privateStore = localSource ? undefined : store ?? await privateReadStore();
    await prepareTable({ root, scratch, candidate, recipe, localSource, store: privateStore });
    const tables = Object.fromEntries(TABLES.map(({ table }) => [table, JSON.parse(String(
      fs.readFileSync(localKey(scratch, `open-data/normalized/${dataset.id}/${openData.version}/${table}.json`))))]));
    const rows = buildFoodRows({ config, tables });
    const key = statsR2Key(config.key, 'prefecture');
    const comparedRows = assertMatchesPublished(rows, parseStatsValuesPayload(JSON.parse(String(await readPublic(key)))));
    const generatedAt = now();
    const { outPath } = writeStatsValues({ metricKey: config.key, unit: config.unit, rows,
      yearFormat: config.yearFormat, recipe: buildRecipe(config), outDir: path.join(scratch, 'stats') });
    const content = fs.readFileSync(outPath);
    parseStatsValuesPayload(JSON.parse(String(content)));
    if (writeLocal) writeJson(path.join(root, '.local/r2', key), JSON.parse(String(content)));
    const staged = writeLocal ? fs.readFileSync(path.join(root, '.local/r2', key)) : content;
    const report = { status: 'PASS', generatedAt, localStaged: writeLocal, metrics: 1, rows: rows.length,
      years: [String(config.years.from), String(config.years.to)], provisionalYears: config.source.config.provisionalYears,
      publishedComparison: { comparedRows, differences: 0 }, files: [{ key, sha256: sha256(staged) }] };
    if (out) writeJson(path.resolve(root, out), report);
    return report;
  } finally { fs.rmSync(scratch, { recursive: true, force: true }); }
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: {
    'write-local': { type: 'boolean', default: false }, 'local-source': { type: 'boolean', default: false }, out: { type: 'string' },
  } });
  const { METRICS_REGISTRY } = requireTs('../../../data-configs/src/registry.ts', import.meta.url);
  const report = await ingestFoodSelfSufficiency({ config: METRICS_REGISTRY[METRIC_KEY],
    localSource: options['local-source'], writeLocal: options['write-local'], out: options.out });
  console.log(JSON.stringify({ status: report.status, rows: report.rows, years: report.years,
    comparedRows: report.publishedComparison.comparedRows, localStaged: report.localStaged }));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
