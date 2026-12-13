/**
 * 水害統計調査 (政府統計コード 00600590) の「表－２ 都道府県別水害被害」(xlsx) を、水害 9 指標の 47 都道府県の値にする。
 *
 * - 平成 27 年 (2015) 以降の年の表は見出しの位置が同じで、47 県の全セルが数値 (被害のない県は 0 と書かれ、「-」も空欄も無い)。
 *   空欄・文字のセルがあれば落とす (欠損を 0 で埋めない)。平成 26 年以前の .xls は被害のない県が空欄で、このパーサの対象外。
 * - 被害額は百万円・当年価格 (社会経済の価格換算をしない値)。
 */
import assert from 'node:assert/strict';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';

const { readXlsxSheet } = requireTs('../../../../data-configs/scripts/lib/read-xlsx-sheet.ts', import.meta.url);

/** 指標と表の列。見出しは [行, 列, 空白を除いた文字] で確かめる。 */
export const FLOOD_COLUMNS = {
  'flood-deaths': { column: 'B', header: [[3, 'B', '死傷者数'], [5, 'B', '死者']] },
  'flood-casualties-total': { column: 'E', header: [[3, 'B', '死傷者数'], [5, 'E', '計']] },
  'flood-affected-rivers': { column: 'I', header: [[3, 'I', '河川・海岸数'], [5, 'I', '一般']] },
  'flood-affected-municipalities': { column: 'L', header: [[3, 'L', '市区町村数'], [5, 'L', '一般']] },
  'flood-damage-general-assets': { column: 'R', header: [[3, 'O', '一般資産等被害額'], [5, 'R', '計']] },
  'flood-damage-public-infrastructure': { column: 'AB', header: [[3, 'S', '公共土木施設被害額'], [5, 'AB', '計']] },
  'flood-damage-road': { column: 'X', header: [[3, 'S', '公共土木施設被害額'], [5, 'X', '道路']] },
  'flood-damage-bridge': { column: 'Y', header: [[3, 'S', '公共土木施設被害額'], [5, 'Y', '橋梁']] },
  'flood-damage-total': { column: 'AF', header: [[4, 'AF', '被害額'], [5, 'AF', '合計']] },
};

const compact = (value) => String(value ?? '').replace(/\s/g, '');
// 公表値は千円の端数を持つ百万円。和の比較は浮動小数の誤差だけを許す
const SUM_TOLERANCE = 0.01;

/** @param {Map<number, Map<string, string>>} rows 行番号 → (列 → 値) */
export function floodValuesFromRows(rows) {
  for (const { header } of Object.values(FLOOD_COLUMNS)) {
    for (const [row, column, text] of header) assert.equal(compact(rows.get(row)?.get(column)), text, `header ${column}${row} must be ${text}`);
  }
  assert.equal(compact(rows.get(2)?.get('AE')), '（被害額単位：百万円）', 'unit header mismatch');
  const byName = new Map();
  let national;
  for (const cells of rows.values()) {
    const name = compact(cells.get('A'));
    if (name === '全国') national = cells;
    if (!PREFECTURES.some((p) => p.prefName === name)) continue;
    assert.ok(!byName.has(name), `duplicate prefecture row ${name}`);
    byName.set(name, cells);
  }
  assert.equal(byName.size, PREFECTURES.length, `prefecture rows: ${byName.size}`);
  assert.ok(national, '全国 row not found');
  return Object.fromEntries(Object.entries(FLOOD_COLUMNS).map(([metricKey, { column }]) => {
    const values = PREFECTURES.map((p) => {
      const cell = byName.get(p.prefName).get(column);
      const value = Number(cell);
      assert.ok(cell !== undefined && compact(cell) !== '' && Number.isFinite(value) && value >= 0,
        `${p.prefName} ${column}: not a published number (${cell ?? 'blank'})`);
      return { areaCode: p.prefCode, areaName: p.prefName, value };
    });
    const total = Number(national.get(column));
    const sum = values.reduce((s, r) => s + r.value, 0);
    assert.ok(Math.abs(sum - total) <= SUM_TOLERANCE, `${metricKey}: sum ${sum} differs from 全国 ${total}`);
    return [metricKey, values];
  }));
}

export async function parseFloodTable2(buffer) {
  return floodValuesFromRows(await readXlsxSheet(buffer, 'hyo2'));
}
