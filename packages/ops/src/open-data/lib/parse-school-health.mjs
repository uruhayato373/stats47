/**
 * 学校保健統計調査 (文部科学省) の都道府県表 (2021 年度以降の xlsx) から、年齢別の割合を県別に取り出す読み取り。
 * シートは見出しの文字列、列は見出しの行をつないだ文字列で特定し、当たる所が 1 つでなければ落とす。
 */
import assert from 'node:assert/strict';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { cellValue } from './parse-source-tables.mjs';

const HEADER_SEARCH_ROWS = 14;
const text = (cell) => String(cellValue(cell) ?? '').normalize('NFKC').replace(/\s+/g, '');

/** 公表の記号: "-" は該当者なし (0)、"X" は標本が少なく公表しない (null)。"…" は調査していない項目なので読まない */
function parseValue(raw, label) {
  if (raw === '-') return 0;
  if (raw === 'X') return null;
  assert.match(raw, /^\d+(\.\d+)?$/, `${label}: unexpected value "${raw}"`);
  return Number(raw);
}

/**
 * 1 つの表の全国と 47 県の値。`columns` に複数の見出しを渡すと足し合わせる (区分の合計を公表していない配置状況用)。
 * @param {import('exceljs').Workbook} workbook
 * @param {{ sheetTitle: RegExp, columns: RegExp[], occurrence?: number }} spec occurrence は同じ見出しが並ぶ列の何番目か (0 始まり)
 */
export function readSchoolHealthTable(workbook, { sheetTitle, columns, occurrence }) {
  const sheets = workbook.worksheets.filter((s) => [1, 2, 3, 4].some((r) => sheetTitle.test(text(s.getCell(r, 1)))));
  assert.equal(sheets.length, 1, `${sheetTitle}: matched ${sheets.length} sheets`);
  const [sheet] = sheets;
  const national = Array.from({ length: HEADER_SEARCH_ROWS }, (_, i) => i + 1).find((r) => text(sheet.getCell(r, 1)) === '全国');
  assert.ok(national, `${sheet.name}: 全国 row not found`);
  const headers = Array.from({ length: sheet.columnCount - 1 }, (_, i) => {
    const parts = [];
    for (let r = 1; r < national; r += 1) if (text(sheet.getCell(r, 1)) === '区分') parts.push(text(sheet.getCell(r, i + 2)));
    return parts.filter((part, k) => part && part !== parts[k - 1]).join('/');
  });
  const targets = columns.map((pattern) => {
    const hits = headers.flatMap((header, i) => (pattern.test(header) ? [i + 2] : []));
    if (occurrence !== undefined) {
      assert.equal(hits.length, 2, `${sheet.name}: ${pattern} matched ${hits.length} columns`);
      return hits[occurrence];
    }
    assert.equal(hits.length, 1, `${sheet.name}: ${pattern} matched ${hits.length} columns`);
    return hits[0];
  });
  const readRow = (row) => {
    const values = targets.map((column) => parseValue(text(sheet.getCell(row, column)), `${sheet.name} R${row}C${column}`));
    return values.includes(null) ? null : Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100;
  };
  const prefectures = PREFECTURES.map((p, i) => {
    assert.equal(text(sheet.getCell(national + 1 + i, 1)), p.prefName, `${sheet.name}: row order (${p.prefName})`);
    return readRow(national + 1 + i);
  });
  return { national: readRow(national), prefectures };
}
