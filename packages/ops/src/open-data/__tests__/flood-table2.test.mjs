import test from 'node:test';
import assert from 'node:assert/strict';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { FLOOD_COLUMNS, floodValuesFromRows } from '../lib/parse-flood-table2.mjs';

/** 表－２の見出しの位置と、47 県・全国の行を持つ小さな写し。 */
function sheet() {
  const rows = new Map();
  const set = (row, column, value) => {
    if (!rows.has(row)) rows.set(row, new Map());
    rows.get(row).set(column, value);
  };
  set(2, 'AE', '（被害額単位：百万円）');
  for (const { header } of Object.values(FLOOD_COLUMNS)) for (const [row, column, text] of header) set(row, column, text);
  PREFECTURES.forEach((p, i) => {
    set(7 + i, 'A', p.prefName);
    for (const { column } of Object.values(FLOOD_COLUMNS)) set(7 + i, column, i === 0 ? '0' : '2.5');
  });
  set(60, 'A', '全国');
  for (const { column } of Object.values(FLOOD_COLUMNS)) set(60, column, '115');
  return rows;
}

test('9 指標を 47 県の値にし、0 と書かれた県は 0 のまま', () => {
  const values = floodValuesFromRows(sheet());
  assert.deepEqual(Object.keys(values), Object.keys(FLOOD_COLUMNS));
  assert.equal(values['flood-damage-total'].length, 47);
  assert.deepEqual(values['flood-damage-total'][0], { areaCode: '01000', areaName: '北海道', value: 0 });
});

test('空欄・「-」は 0 で埋めずに落とす', () => {
  const blank = sheet();
  blank.get(9).delete('X');
  assert.throws(() => floodValuesFromRows(blank), /岩手県 X: not a published number \(blank\)/);
  const dash = sheet();
  dash.get(9).set('B', '-');
  assert.throws(() => floodValuesFromRows(dash), /岩手県 B: not a published number \(-\)/);
});

test('見出しの位置の違い・全国との不一致で落ちる', () => {
  const header = sheet();
  header.get(5).set('X', '橋梁');
  assert.throws(() => floodValuesFromRows(header), /header X5 must be 道路/);
  const total = sheet();
  total.get(60).set('AF', '120');
  assert.throws(() => floodValuesFromRows(total), /flood-damage-total: sum 115 differs from 全国 120/);
});
