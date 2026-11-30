import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { METRIC_KEY, assertMatchesPublished, buildFoodRows } from '../ingest-food-self-sufficiency.mjs';
import { ROOT, loadCatalog } from '../lib/contracts.mjs';

const { METRICS_REGISTRY } = requireTs('../../../../data-configs/src/registry.ts', import.meta.url);
const config = METRICS_REGISTRY[METRIC_KEY];

function table(id, estimate, years) {
  const { datasetId, version } = config.source.config.provenance.openData;
  return { datasetId, version, table: id, rows: years.flatMap((year) => PREFECTURES.map((p, i) => ({
    areaCode: p.prefCode, areaLevel: 'prefecture', time: String(year), dims: { basis: 'カロリーベース', estimate }, value: i, unit: '％',
  }))) };
}
const tables = () => ({
  // 範囲の外の年度 (1998〜2007) は正規化表にあっても取り込まない
  'calorie-confirmed': table('calorie-confirmed', '確定値', Array.from({ length: 26 }, (_, i) => 1998 + i)),
  'calorie-provisional': table('calorie-provisional', '概算値', [2024]),
});

test('指標定義は取得定義の版と表を指し、公開の年度の範囲と概算値の年度を持つ', () => {
  const catalog = loadCatalog(ROOT);
  const ref = config.source.config.provenance.openData;
  const recipe = catalog.recipes.find((r) => r.datasetId === ref.datasetId);
  assert.equal(recipe.version, ref.version);
  assert.deepEqual(recipe.normalize.tables.map((t) => t.table), ['calorie-confirmed', 'calorie-provisional']);
  assert.deepEqual(config.years, { from: 2008, to: 2024 });
  assert.deepEqual(config.source.config.provisionalYears, ['2024']);
});

test('2 表を指定の年度の 47 県の行にする', () => {
  const rows = buildFoodRows({ config, tables: tables() });
  assert.equal(rows.length, 17 * 47);
  assert.deepEqual([...new Set(rows.map((r) => r.yearCode))].sort(), Array.from({ length: 17 }, (_, i) => String(2008 + i)));
  assert.equal(rows[0].areaName, '北海道');
});

test('県が欠ける・年度が重なる・概算値の年度が定義と違うと落ちる', () => {
  const missing = tables();
  missing['calorie-confirmed'].rows = missing['calorie-confirmed'].rows.filter((r) => !(r.time === '2022' && r.areaCode === '47000'));
  assert.throws(() => buildFoodRows({ config, tables: missing }), /2022: 46 prefectures/);

  const overlap = tables();
  overlap['calorie-provisional'] = table('calorie-provisional', '概算値', [2023, 2024]);
  assert.throws(() => buildFoodRows({ config, tables: overlap }), /duplicate observation 2023/);

  // 次の公表で 2024 年度が確定値になったら、定義の provisionalYears を直すまで書けない
  const confirmed = tables();
  confirmed['calorie-confirmed'] = table('calorie-confirmed', '確定値', Array.from({ length: 27 }, (_, i) => 1998 + i));
  confirmed['calorie-provisional'].rows = [];
  assert.throws(() => buildFoodRows({ config, tables: confirmed }), /provisionalYears mismatch/);
});

test('公開中の値が変わる・消えると落ちる', () => {
  const rows = buildFoodRows({ config, tables: tables() });
  const published = { metricKey: METRIC_KEY, rows: rows.filter((r) => r.yearCode <= '2021').map((r) => ({ ...r })) };
  assert.equal(assertMatchesPublished(rows, published), 14 * 47);
  const changed = { ...published, rows: published.rows.map((r, i) => (i === 0 ? { ...r, value: r.value + 1 } : r)) };
  assert.throws(() => assertMatchesPublished(rows, changed), /1 published values differ: 2008 北海道/);
  const older = { ...published, rows: [...published.rows, { areaCode: '01000', areaName: '北海道', yearCode: '2007', value: 1 }] };
  assert.throws(() => assertMatchesPublished(rows, older), /published values differ: 2007/);
});

test('external-metric-ingest.yml がこの取り込みを起動できる', () => {
  const workflow = YAML.parse(fs.readFileSync(path.join(ROOT, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  assert.ok(workflow.on.workflow_dispatch.inputs.ingest.options.includes('food-self-sufficiency'));
  assert.match(workflow.jobs.ingest.steps.find((s) => s.run?.includes('case "$INGEST"')).run,
    /food-self-sufficiency\) script=packages\/ops\/src\/open-data\/ingest-food-self-sufficiency\.mjs;/);
});
