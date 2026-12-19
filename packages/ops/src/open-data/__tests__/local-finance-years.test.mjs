import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';
import { PREF_AREA_CODES, PREFECTURE_COUNT, to2DigitPrefCode } from '../../../../area/mirror/prefectures.cjs';
import { assignRanks, buildCityPayload, buildPrefecturePayload } from '../ingest-local-finance-years.mjs';

/**
 * 財政 9 指標に決算カードの 2023・2024 年度を足す取り込みが、公開中の年度を変えず、照合が外れたら止まることを守る。
 * 壊れると、社会・人口統計体系の値と違う年度が混ざったまま、または既存の年度が書き換わったまま R2 に上がる。
 */
const recipe = { configHash: 'new' };
const cityRow = (areaCode, yearCode, value) => ({ areaCode, areaName: `名${areaCode}`, yearCode, yearName: `${yearCode}年度`, value, unit: '％', rank: null, prefectureCode: to2DigitPrefCode(areaCode) });
const card = (areaCode, v) => ({ areaCode, prefName: '県', name: `市${areaCode}`, x: v });

test('順位は年度ごとに値の大きい順・同じ値は同じ順位・値の無い行は順位なし', () => {
  const rows = assignRanks([cityRow('01', '2023', 5), cityRow('02', '2023', 9), cityRow('03', '2023', 5), cityRow('04', '2023', null), cityRow('05', '2024', 1)]);
  assert.deepEqual(rows.map((r) => r.rank), [2, 1, 2, null, 1]);
});

test('市区町村: 公開中の年度は変えず、足す年度だけを作る。公開中が null の団体は足す年度も null', () => {
  const published = { metricKey: 'm', entityKind: 'city', rows: [cityRow('01100', '2021', 1), cityRow('01100', '2022', 2), cityRow('13101', '2022', null), cityRow('01100', '2023', 99)], meta: { recipe: { configHash: 'old' } } };
  const cards = { 2022: [card('01100', 2), card('13101', 0.9)], 2023: [card('01100', 3), card('13101', 1)], 2024: [card('01100', 4), card('13101', 1)] };
  const { payload, summary, cityCountsByYear } = buildCityPayload({ metricKey: 'm', field: 'x', published, cards, recipe, generatedAt: 't' });

  assert.deepEqual(payload.rows.slice(0, 3), published.rows.slice(0, 3));
  const added = payload.rows.slice(3).map((r) => `${r.areaCode}:${r.yearCode}:${r.value}:${r.rank}`);
  assert.deepEqual(added, ['01100:2023:3:1', '13101:2023:null:null', '01100:2024:4:1', '13101:2024:null:null']);
  assert.equal(summary.heldNullAsPublished, 1);
  assert.deepEqual(cityCountsByYear, { 2021: 1, 2022: 2, 2023: 2, 2024: 2 });
  assert.deepEqual(payload.meta.recipe, recipe);
  assert.deepEqual(payload.meta.yearRange, ['2021', '2024']);
});

test('市区町村: 公開中の 2022 年度と決算カードが 1 団体でも違えば止まる', () => {
  const published = { rows: [cityRow('01100', '2022', 2)], meta: {} };
  const cards = { 2022: [card('01100', 2.1)], 2023: [card('01100', 3)], 2024: [card('01100', 4)] };
  assert.throws(() => buildCityPayload({ metricKey: 'm', field: 'x', published, cards, recipe, generatedAt: 't' }), /公開値と 1 件違う/);
});

const HYOGO = '28';
const prefRows = (year, valueOf) => PREF_AREA_CODES.map((areaCode) => {
  const pc = to2DigitPrefCode(areaCode);
  return { areaCode, areaName: `県${pc}`, yearCode: year, yearName: `${year}年度`, value: valueOf(pc), unit: '％', rank: null };
});
const financeCards = (override = {}) => Object.fromEntries(PREF_AREA_CODES.map((areaCode, i) => {
  const pc = to2DigitPrefCode(areaCode);
  return [pc, { years: { 2022: { debtServiceRatio: override[pc] ?? 10 }, 2023: { debtServiceRatio: 11 + i / 10 }, 2024: { debtServiceRatio: 12 } } }];
}));
const prefBase = (v2023 = (i) => 11 + i / 10) => ({
  2023: PREF_AREA_CODES.map((areaCode, i) => ({ areaCode, realDebtServiceRatio: v2023(i) })),
  2024: PREF_AREA_CODES.map((areaCode) => ({ areaCode, realDebtServiceRatio: 12 })),
});
const prefArgs = (published, fc, base) => ({ metricKey: 'real-public-debt-service-ratio', field: 'debtServiceRatio', baseField: 'realDebtServiceRatio', published, financeCards: fc, prefBase: base, recipe, generatedAt: 't' });

test('都道府県: 既知の違い (兵庫県 2022 年度) は公開中の値を残して通し、47 県の 2 年度を足す', () => {
  const published = { rows: prefRows('2022', (pc) => (pc === HYOGO ? 15.5 : 10)), meta: {} };
  const { payload, summary } = buildPrefecturePayload(prefArgs(published, financeCards({ [HYOGO]: 15.2 }), prefBase()));
  assert.equal(payload.rows.length, PREFECTURE_COUNT * 3);
  assert.equal(payload.rows.find((r) => to2DigitPrefCode(r.areaCode) === HYOGO && r.yearCode === '2022').value, 15.5);
  assert.equal(payload.rows.filter((r) => r.yearCode === '2024' && r.rank === 1).length, PREFECTURE_COUNT);
  assert.deepEqual(summary.knownDifferencesKept, ['real-public-debt-service-ratio|28|2022']);
});

test('都道府県: 既知以外の違い・基礎数値との違いは止まる', () => {
  const published = { rows: prefRows('2022', (pc) => (pc === HYOGO ? 15.5 : 10)), meta: {} };
  assert.throws(() => buildPrefecturePayload(prefArgs(published, financeCards({ [HYOGO]: 15.2, 13: 9 }), prefBase())), /1 件違う/);
  assert.throws(() => buildPrefecturePayload(prefArgs(published, financeCards({ [HYOGO]: 15.2 }), prefBase(() => 0))), /基礎数値 0 が違う/);
});

// 値を R2 に上げる経路は external-metric-ingest.yml だけ。選択肢に無いと、指標定義が 2024 年度まで広がっても値が入らない
test('external-metric-ingest.yml がこの取り込みを起動できる', () => {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
  const workflow = YAML.parse(fs.readFileSync(path.join(root, '.github/workflows/external-metric-ingest.yml'), 'utf8'));
  assert.ok(workflow.on.workflow_dispatch.inputs.ingest.options.includes('local-finance-years'));
  const run = workflow.jobs.ingest.steps.find((s) => s.run?.includes('case "$INGEST"')).run;
  assert.match(run, /local-finance-years\) script=packages\/ops\/src\/open-data\/ingest-local-finance-years\.mjs;/);
});
