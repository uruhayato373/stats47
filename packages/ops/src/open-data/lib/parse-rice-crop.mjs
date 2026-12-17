/**
 * 農林水産省「作物統計」収穫量累年統計 水稲 (都道府県・全国の .xls) から、作付面積 (子実用)・10a 当たり収量・収穫量 (子実用) の
 * 年産ごとの値を取り出す。列の位置は見出し行の文言で確かめ、ずれていれば落とす (列を黙って読み違えない)。
 * 10a 当たり収量と収穫量は「収穫期」の「ふるい目幅 1.70mm で選別」の列 (令和2年産以降も同じ基準で並ぶ列)。
 */
import assert from 'node:assert/strict';
import { readXls } from '../../data/lib/read-xls.mjs';

// 0 始まりの列番号と行番号 (readXls の rows は 0 始まり)。
const COL = { year: 0, area: 1, yieldPer10a: 26, harvest: 27 };
const HEADER_ROWS = { title: 3, group: 4, sieve: 5, item: 6, unit: 7 };
const FIRST_DATA_ROW = 8;

const text = (sheet, row, col) => String(sheet.rows.get(row)?.get(col) ?? '').replace(/\s+/g, '');

/** 見出し行の文言が想定の列を指していなければ落とす。 */
export function assertRiceLayout(sheet, expectedName) {
  const at = (key, col) => text(sheet, HEADER_ROWS[key], col);
  assert.equal(at('title', 0), expectedName, `sheet title ${at('title', 0)} != ${expectedName}`);
  assert.match(at('group', COL.area), /^作付面積\(子実用\)$|^作付面積（子実用）$/, 'column 1 is not 作付面積(子実用)');
  assert.match(at('group', COL.yieldPer10a), /収穫期/, 'column 26 is not 収穫期');
  assert.match(at('sieve', COL.yieldPer10a), /ふるい目幅1\.70mmで選別/, 'column 26 is not the 1.70mm sieve');
  assert.match(at('item', COL.yieldPer10a), /^10a当たり収量$/, 'column 26 is not 10a当たり収量');
  assert.match(at('item', COL.harvest), /^収穫量[（(]子実用[）)]$/, 'column 27 is not 収穫量(子実用)');
  assert.equal(at('unit', COL.area), 'ha');
  assert.equal(at('unit', COL.yieldPer10a), 'kg');
  assert.equal(at('unit', COL.harvest), 't');
}

/** 1 ファイル → { name, years: Map<西暦(文字列), {area, yieldPer10a, harvest}> }。値の無い年 (…・-・x) は含めない。 */
export function parseRiceWorkbook(buffer, expectedName) {
  const sheets = readXls(buffer);
  assert.equal(sheets.length, 1, `expected 1 sheet, got ${sheets.length}`);
  const sheet = sheets[0];
  assertRiceLayout(sheet, expectedName);
  const years = new Map();
  for (const [row, cols] of [...sheet.rows].sort((a, b) => a[0] - b[0])) {
    if (row < FIRST_DATA_ROW) continue;
    const label = String(cols.get(COL.year) ?? '');
    const m = /\((\d{4})\)/.exec(label);
    if (!m) continue;
    assert.ok(!years.has(m[1]), `${expectedName}: duplicate year ${m[1]}`);
    const pick = (col) => {
      const v = cols.get(col);
      return typeof v === 'number' && Number.isFinite(v) ? v : null;
    };
    years.set(m[1], { area: pick(COL.area), yieldPer10a: pick(COL.yieldPer10a), harvest: pick(COL.harvest) });
  }
  assert.ok(years.size > 0, `${expectedName}: no year rows`);
  return { name: expectedName, years };
}
