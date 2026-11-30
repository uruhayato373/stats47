import test from 'node:test';
import assert from 'node:assert/strict';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { require as requireTs } from 'tsx/cjs/api';
import { aggregateRoadRows } from '../lib/parse-road-annual-report.mjs';
import { compareRoadValues, roadValues } from '../compare-road-annual-report.mjs';

const { to2DigitPrefCode } = requireTs('../../../../area/src/utils/area-code.ts', import.meta.url);

const CITY_CODES = ['0110', '0410', '1110', '1210', '1410', '1413', '1415', '1510', '2210', '2213', '2310', '2610', '2710', '2714',
  '2810', '3310', '3410', '4010', '4013', '4310'];

/** 年報の表の形 (見出し 4〜6 行目、県の行、指定都市の行、合計の行) の小さな写し。値は m。 */
function sheet({ title = '<<合　　　　　　　　　　計>>' } = {}) {
  const row = (entries) => new Map(Object.entries(entries).map(([k, v]) => [k, String(v)]));
  const rows = new Map([
    [1, row({ N: title })],
    [4, row({ B: '実 延 長 計' })],
    [5, row({ N: '舗　　装　　道', Q: '簡易舗装道', R: '未舗装道' })],
    [6, row({ P: '計' })],
  ]);
  let number = 9;
  for (const p of PREFECTURES) rows.set(number++, row({ A: `${to2DigitPrefCode(p.prefCode)}${p.prefName}`, B: 1000, P: 300, Q: 500, R: 200 }));
  for (const code of CITY_CODES) rows.set(number++, row({ A: `${code}市`, B: 100, P: 30, Q: 50, R: 20 }));
  const count = PREFECTURES.length + CITY_CODES.length / 10;
  rows.set(number, row({ A: '合　　計', B: count * 1000, P: count * 300, Q: count * 500, R: count * 200 }));
  return rows;
}

test('指定都市の行を県へ足し、舗装は舗装道と簡易舗装道の和', () => {
  const result = aggregateRoadRows(sheet(), { title: '合計' });
  assert.equal(result.length, 47);
  const by = Object.fromEntries(result.map((r) => [r.areaName, r]));
  assert.deepEqual([by['青森県'].length, by['青森県'].paved], [1000, 800]);
  assert.deepEqual([by['北海道'].length, by['北海道'].paved], [1100, 880]);
  assert.deepEqual([by['神奈川県'].length, by['神奈川県'].paved], [1300, 1040]);
});

test('表の種類違い・指定都市の欠け・合計との不一致で落ちる', () => {
  assert.throws(() => aggregateRoadRows(sheet(), { title: '市町村道' }), /table title mismatch/);
  const missing = sheet();
  missing.delete(9 + 47);
  assert.throws(() => aggregateRoadRows(missing, { title: '合計' }), /designated city rows: 19/);
  const total = sheet();
  total.get(9 + 47 + 20).set('B', String(Number(total.get(9 + 47 + 20).get('B')) + 1));
  assert.throws(() => aggregateRoadRows(total, { title: '合計' }), /length: sum of rows differs/);
});

test('照合は 0.05km までを一致とし、超える県を返す', () => {
  const parsed = { 15: aggregateRoadRows(sheet(), { title: '合計' }) };
  const values = roadValues(parsed, { tables: [15], field: 'length' });
  const published = { metricKey: 'x', rows: PREFECTURES.map((p) => ({ areaCode: p.prefCode, areaName: p.prefName, yearCode: '2023', value: values.get(p.prefCode) })) };
  assert.deepEqual(compareRoadValues(published, values, '2023'), { compared: 47, differences: [] });
  published.rows[1].value += 0.05;
  published.rows[2].value += 0.2;
  assert.deepEqual(compareRoadValues(published, values, '2023').differences.map((d) => d.areaName), ['岩手県']);
});
