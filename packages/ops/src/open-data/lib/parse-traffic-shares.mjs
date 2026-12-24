/**
 * 警察庁 交通事故統計情報のオープンデータ (本票 CSV・Shift_JIS) から、死亡・負傷事故のうち夜間・人対車両・自転車関与の件数を県別に数える。
 *
 * コードの意味は警察庁のコード表 (codebook_2025.xlsx):
 *   昼夜 21・22・23 = 夜間 / 事故類型 01 = 人対車両 / 当事者種別 51・52 = 自転車・駆動補助機付自転車 (特定小型原付は含めない)
 * 自転車は当事者 A か B のどちらかが該当すれば 1 件 (自転車どうしの事故も 1 件)。
 * 県コードは取得定義 (recipes.json) の写像をそのまま使い、表に無いコードは落とす。
 */
import assert from 'node:assert/strict';
import { parse } from 'csv-parse/sync';

export const NIGHT_CODES = new Set(['21', '22', '23']);
export const DAY_CODES = new Set(['11', '12', '13']);
export const PEDESTRIAN_TYPE = '01';
export const ACCIDENT_TYPES = new Set(['01', '21', '41', '61']);
export const BICYCLE_PARTIES = new Set(['51', '52']);

/** prefMapping: 警察庁の県コード → JIS の 2 桁。戻り値は JIS の県コード → { total, night, pedestrian, bicycle }。 */
export function countTrafficShares(bytes, prefMapping) {
  const text = new TextDecoder('shift_jis', { fatal: true }).decode(bytes);
  const records = parse(text, { columns: true });
  assert.ok(records.length > 0, 'honhyo is empty');
  for (const name of ['都道府県コード', '昼夜', '事故類型', '当事者種別（当事者A）', '当事者種別（当事者B）']) {
    assert.ok(name in records[0], `honhyo column ${name} missing`);
  }
  const byPref = new Map();
  for (const r of records) {
    const pref = prefMapping[r['都道府県コード']];
    assert.ok(pref, `unknown police prefecture code ${r['都道府県コード']}`);
    assert.ok(NIGHT_CODES.has(r['昼夜']) || DAY_CODES.has(r['昼夜']), `unknown daylight code ${r['昼夜']}`);
    assert.ok(ACCIDENT_TYPES.has(r['事故類型']), `unknown accident type ${r['事故類型']}`);
    const row = byPref.get(pref) ?? { total: 0, night: 0, pedestrian: 0, bicycle: 0 };
    row.total += 1;
    if (NIGHT_CODES.has(r['昼夜'])) row.night += 1;
    if (r['事故類型'] === PEDESTRIAN_TYPE) row.pedestrian += 1;
    if (BICYCLE_PARTIES.has(r['当事者種別（当事者A）']) || BICYCLE_PARTIES.has(r['当事者種別（当事者B）'])) row.bicycle += 1;
    byPref.set(pref, row);
  }
  return byPref;
}
