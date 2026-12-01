/**
 * 国土交通省「道路統計年報」道路の現況の「都道府県別実延長内訳」の表 (xlsx) を、47 都道府県の実延長と舗装延長にする。
 *
 * - 表の行は都道府県 (「01北海道」) と政令指定都市 (「0110札幌市」) に分かれていて、都道府県の行は指定都市を含まない。
 *   指定都市の行を先頭 2 桁の県へ足し、表の「合計」の行と一致することを確かめる。
 * - セルの値は m の整数 (表示は km)。舗装は「舗装道」の計と「簡易舗装道」の和 (社会・人口統計体系の舗装道路実延長と同じ範囲)。
 * - 年報 N 年版の値は N-1 年 3 月 31 日現在 (社会・人口統計体系の年度 N-1 と同じ値)。
 */
import assert from 'node:assert/strict';
import { require as requireTs } from 'tsx/cjs/api';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';

const { readXlsxSheet } = requireTs('../../../../data-configs/scripts/lib/read-xlsx-sheet.ts', import.meta.url);
const { to2DigitPrefCode } = requireTs('../../../../area/src/utils/area-code.ts', import.meta.url);

const DESIGNATED_CITY_ROWS = 20;
const ROUNDING_METERS = 5;
const PREF_ROW = /^(\d{2})\s*[^\d\s]/;
const CITY_ROW = /^((\d{2})\d{2})\s*[^\d\s]/; // 2 番目の組は県の番号
const compact = (value) => String(value ?? '').replace(/\s/g, '');
// 表の種類の見出しは括弧の種類と重ね方 (<< >> や 〈 〉) が表ごとに違うので、括弧を外して比べる
const bare = (value) => compact(value).replace(/[<>《》〈〉＜＞（）()]/g, '');

/** 列の見出しが想定の位置にあることを確かめる (年版で列が動いたら落とす)。 */
function assertHeader(rows, title) {
  const cell = (row, col) => compact(rows.get(row)?.get(col));
  assert.equal(cell(4, 'B'), '実延長計', 'column B must be 実延長計');
  assert.equal(cell(5, 'N'), '舗装道', 'column N-P must be 舗装道');
  assert.equal(cell(6, 'P'), '計', 'column P must be the 舗装道 total');
  assert.equal(cell(5, 'Q'), '簡易舗装道', 'column Q must be 簡易舗装道');
  assert.equal(cell(5, 'R'), '未舗装道', 'column R must be 未舗装道');
  assert.equal(bare(rows.get(1)?.get('N')), title, 'table title mismatch');
}

/**
 * @param {SheetCells} rows 行番号 → (列 → 値)
 * @param {{title: string}} options 表の種類の見出し (N1)
 * @returns {{areaCode: string, areaName: string, length: number, paved: number}[]} 単位は m
 * @typedef {Map<number, Map<string, string>>} SheetCells
 */
export function aggregateRoadRows(rows, { title }) {
  assertHeader(rows, title);
  const byPref = new Map(PREFECTURES.map((p) => [to2DigitPrefCode(p.prefCode), { length: 0, paved: 0, seen: false }]));
  const prefRows = new Set();
  const cityRows = new Set();
  let total;
  for (const [rowNumber, cells] of [...rows].sort((a, b) => a[0] - b[0])) {
    const label = String(cells.get('A') ?? '').trim();
    const isTotal = compact(label) === '合計';
    const city = CITY_ROW.exec(label);
    const pref = city ? null : PREF_ROW.exec(label);
    if (!isTotal && !city && !pref) continue;
    const number = (col) => {
      const value = Number(cells.get(col) ?? 0);
      assert.ok(Number.isInteger(value) && value >= 0, `row ${rowNumber} column ${col}: ${cells.get(col)}`);
      return value;
    };
    assert.ok(cells.has('B'), `row ${rowNumber} (${label}): 実延長計 is blank`);
    const length = number('B');
    const paved = number('P') + number('Q');
    // 路面別の内訳 (舗装道 + 簡易舗装道 + 未舗装道) は公表値の行で合わないことがある (熊本県の行で 1km 余り) ので、
    // 内訳の一致は求めず、超過だけを落とす (列の取り違えの検出)
    assert.ok(paved <= length + ROUNDING_METERS, `row ${rowNumber} (${label}): 舗装 ${paved} exceeds 実延長計 ${length}`);
    if (isTotal) { total = { length, paved }; continue; }
    const code = (city ?? pref)[1];
    const target = byPref.get(city ? city[2] : code);
    assert.ok(target, `unknown prefecture code ${label}`);
    const seen = city ? cityRows : prefRows;
    assert.ok(!seen.has(code), `duplicate row ${label}`);
    seen.add(code);
    target.length += length;
    target.paved += paved;
    if (pref) target.seen = true;
  }
  assert.equal(prefRows.size, PREFECTURES.length, `prefecture rows: ${prefRows.size}`);
  assert.equal(cityRows.size, DESIGNATED_CITY_ROWS, `designated city rows: ${cityRows.size}`);
  assert.ok(total, 'total row (合計) not found');
  const result = PREFECTURES.map((p) => {
    const { length, paved } = byPref.get(to2DigitPrefCode(p.prefCode));
    return { areaCode: p.prefCode, areaName: p.prefName, length, paved };
  });
  for (const field of ['length', 'paved']) {
    assert.equal(result.reduce((sum, r) => sum + r[field], 0), total[field], `${field}: sum of rows differs from 合計`);
  }
  return result;
}

export async function parseRoadTable(buffer, { sheet, title }) {
  return aggregateRoadRows(await readXlsxSheet(buffer, sheet), { title });
}
