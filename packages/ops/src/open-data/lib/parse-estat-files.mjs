/**
 * e-Stat のファイル提供の統計表 (介護保険・調剤医療費・在日米軍施設・年金・健診・高卒就職・無医地区・日本語指導) から県別の値を取り出す読み取り。
 * 列は見出しの文字で特定し、県の並びは県名で確かめる。形が変わったら止まる。
 */
import assert from 'node:assert/strict';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { cellValue, shortName } from './parse-source-tables.mjs';

const text = (value) => String(value ?? '').normalize('NFKC').replace(/\s+/g, '');

/** 介護保険事業状況報告の県別表 (5 行目が見出し、次の行から 47 県、最後が全国計) の 1 列。県の合計を全国計と照合する */
export function readCareInsuranceColumn(workbook, { title, group, column }) {
  const at = (sheet, r, c) => text(cellValue(sheet.getCell(r, c)));
  const sheets = workbook.worksheets.filter((s) => title.test(at(s, 1, 1)) && (!group || group.test(at(s, 4, 2))));
  assert.equal(sheets.length, 1, `${title}: matched ${sheets.length} sheets`);
  const [sheet] = sheets;
  const columns = Array.from({ length: sheet.columnCount }, (_, i) => i + 1).filter((c) => at(sheet, 5, c) === column);
  assert.equal(columns.length, 1, `${sheet.name}: ${column} matched ${columns.length} columns`);
  const read = (r, name) => {
    assert.equal(at(sheet, r, 1), name, `${sheet.name}: row ${r}`);
    const value = Number(cellValue(sheet.getCell(r, columns[0])));
    assert.ok(Number.isInteger(value) && value > 0, `${sheet.name}: ${name} ${value}`);
    return value;
  };
  const prefectures = PREFECTURES.map((p, i) => read(6 + i, p.prefName));
  const national = read(6 + PREFECTURES.length, '全国計');
  assert.equal(prefectures.reduce((a, b) => a + b, 0), national, `${sheet.name}: sum of prefectures`);
  return { prefectures, national };
}

/** 市町村別後発医薬品割合 (県ごとに 1 シート) の県計。県計はその月の市町村の最小と最大の間に入る */
export function readGenericDrugShares(workbook, month) {
  return PREFECTURES.map((p, i) => {
    const sheet = workbook.worksheets[i];
    const at = (r, c) => text(cellValue(sheet.getCell(r, c)));
    assert.equal(at(5, 1), shortName(p.prefName), `sheet ${i + 1}`);
    const column = Array.from({ length: sheet.columnCount }, (_, c) => c + 1).filter((c) => at(3, c) === month);
    assert.equal(column.length, 1, `${sheet.name}: ${month} matched ${column.length} columns`);
    const [c] = column;
    assert.equal(at(8, 9), shortName(p.prefName), `${sheet.name}: prefecture row`);
    const value = Number(at(8, c));
    const cities = [];
    for (let r = 9; r <= sheet.rowCount; r += 1) if (/^\d{5}$/.test(at(r, 10)) && /^\d/.test(at(r, c))) cities.push(Number(at(r, c)));
    assert.ok(cities.length > 0 && value > Math.min(...cities) && value < Math.max(...cities) && value < 100, `${sheet.name}: ${value}`);
    return { value, cities: cities.length };
  });
}

/** 在日米軍専用施設の県別面積 (千平方メートル)。公表の割合と 0.01 ポイント以内で合う */
export function parseUsForcesArea(csv) {
  const rows = csv.replace(/^﻿/, '').trim().split(/\r?\n/).map((line) => line.split(','));
  assert.equal(rows[0][1], '面積（千㎡）', 'US forces: header');
  const areas = PREFECTURES.map((p, i) => {
    assert.equal(rows[i + 1][0], p.prefName, `US forces: row ${i + 1}`);
    assert.match(rows[i + 1][1], /^\d+$/, `US forces: ${p.prefName}`);
    return Number(rows[i + 1][1]);
  });
  const total = areas.reduce((a, b) => a + b, 0);
  areas.forEach((area, i) => assert.ok(Math.abs((area / total) * 100 - Number.parseFloat(rows[i + 1][2])) <= 0.0101, `US forces: share of ${PREFECTURES[i].prefName}`));
  return { areas, total };
}

/**
 * 県名の行を名前で探す表。headers は [行, 列, 見出し] で、列の意味が変わったら止まる。
 * 47 県 (と extra の行) の合計を、全国の行 total と列ごとに照合する。rounding は、公表値が単位未満を丸めているときの差の上限。
 */
export function readPrefectureRows(workbook, { sheet: sheetName, headers, nameColumn, totalColumn = nameColumn, total, columns, extra = [], rounding = 0 }) {
  const sheet = sheetName ? workbook.getWorksheet(sheetName) : workbook.worksheets[0];
  assert.ok(sheet, `${sheetName}: sheet missing`);
  const at = (r, c) => text(cellValue(sheet.getCell(r, c)));
  for (const [r, c, label] of headers) assert.equal(at(r, c), label, `${sheet.name}: header ${r},${c}`);
  const read = (names, column = nameColumn) => {
    const rows = Array.from({ length: sheet.rowCount }, (_, i) => i + 1).filter((r) => names.includes(at(r, column)));
    assert.equal(rows.length, 1, `${sheet.name}: ${names[0]} matched ${rows.length} rows`);
    return columns.map((c) => {
      const value = Number(at(rows[0], c) || NaN);
      assert.ok(Number.isInteger(value) && value >= 0, `${sheet.name}: ${names[0]} column ${c} ${value}`);
      return value;
    });
  };
  const prefectures = PREFECTURES.map((p) => read([p.prefName, shortName(p.prefName)]));
  const national = read([total], totalColumn);
  const all = [...prefectures, ...extra.map((name) => read([name]))];
  columns.forEach((c, i) => {
    const sum = all.reduce((s, row) => s + row[i], 0);
    assert.ok(Math.abs(sum - national[i]) <= rounding, `${sheet.name}: sum of column ${c} ${sum} != ${national[i]}`);
  });
  return { prefectures, national };
}

/** シートを (行, 列) の 1 始まりで読む関数にする。xls (readXls のシート) は 0 始まりなのでずらす */
export const sheetReader = (sheet) => (sheet.rows instanceof Map
  ? (r, c) => text(sheet.rows.get(r - 1)?.get(c - 1))
  : (r, c) => text(cellValue(sheet.getCell(r, c))));

const SCAN_ROWS = 200;

/**
 * 47 県が県の順に続く行のまとまりを探して読む。地方と県の両方に「北海道」「沖縄」がある表でも、47 行続くのは県だけなので取り違えない。
 * headers は [行, 列, 見出し]。戻り値の after は、まとまりの直後の行の番号 (全国の行が下にある表で使う)。
 */
export function readPrefectureRun(at, { headers, nameColumn, columns }) {
  for (const [r, c, label] of headers) assert.equal(at(r, c), label, `header ${r},${c}`);
  const named = (r, p) => [p.prefName, shortName(p.prefName)].includes(at(r, nameColumn));
  const starts = Array.from({ length: SCAN_ROWS }, (_, i) => i + 1).filter((r) => PREFECTURES.every((p, i) => named(r + i, p)));
  assert.equal(starts.length, 1, `47 県が続く行のまとまりが ${starts.length} 個`);
  const number = (r, c) => {
    const value = Number(at(r, c) || NaN);
    assert.ok(Number.isFinite(value) && value >= 0, `${r} 行 ${c} 列が数値でない: ${at(r, c)}`);
    return value;
  };
  return { rows: PREFECTURES.map((_, i) => columns.map((c) => number(starts[0] + i, c))), after: starts[0] + PREFECTURES.length, number };
}

/** 列ごとの 47 県の合計が全国の値と一致すること */
export function assertNationalSum(rows, national, label) {
  national.forEach((expected, i) => assert.equal(rows.reduce((sum, row) => sum + row[i], 0), expected, `${label}: ${i + 1} 列目の合計`));
}
