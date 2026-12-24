import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { buildPayload, readDeductions, readHistory, readReceipts } from '../ingest-furusato-municipalities.mjs';

const { Workbook } = createRequire(import.meta.url)('exceljs');
const YEARS = 18;
const sheetOf = (rows) => {
  const sheet = new Workbook().addWorksheet('s');
  for (const [number, cells] of rows) for (const [column, value] of Object.entries(cells)) sheet.getRow(number).getCell(Number(column)).value = value;
  return sheet;
};
/** 全年度を同じ千円の額にした履歴表の行 */
const history = (first, name, thousand) => ({ 1: first, 2: name, ...Object.fromEntries(Array.from({ length: YEARS }, (_, i) => [3 + i * 2, thousand])) });
const receipts = () => readReceipts(sheetOf([
  [14, { 1: 10006, 2: '北海道', 3: 0, 5: 999 }],
  [15, { 1: 11002, 2: '北海道', 3: '札幌市', 5: 1500 }],
  [16, { 1: 12025, 2: '北海道', 3: '函館市', 5: 500 }],
]));

test('都道府県自身の行を除き、千円を円に直して、県の市町村合計と照合する', () => {
  const sheet = sheetOf([[5, history('北海道', null, 1)], [6, history('北海道', '札幌市', 1.5)], [7, history('北海道', '函館市', 0.5)], [8, history('市町村合計', null, 2)]]);
  const { rows, checkedTotals } = readHistory(sheet, receipts());
  assert.equal(checkedTotals, 1);
  assert.equal(rows.length, 2 * YEARS);
  assert.deepEqual(rows[0], { areaCode: '01100', yearCode: '2008', value: 1500 });
});

test('県の合計とずれた表・受入額の表と違う最新年度・表に無い市区町村で止まる', () => {
  const total = (thousand, sapporo = 1.5, name = '札幌市') => sheetOf([[6, history('北海道', name, sapporo)], [8, history('市町村合計', null, thousand)]]);
  assert.throws(() => readHistory(total(5), receipts()), /合計が合わない/);
  assert.throws(() => readHistory(total(9, 9), receipts()), /合計が合わない/);
  assert.throws(() => readHistory(total(1.5, 1.5, '架空市'), receipts()), /受入額の表に無い/);
});

test('控除額は総計の行と一致しなければ止まり、空欄を 0 にしない', () => {
  const rows = (total, hakodate = 5) => sheetOf([[19, { 1: 11002, 2: '北海道', 57: 10.5 }], [20, { 1: 12025, 2: '北海道', 57: hakodate }], [21, { 2: '北海道集計', 57: 15.5 }], [22, { 2: '総計', 57: total }]]);
  assert.deepEqual(readDeductions(rows(15.5)).map((row) => row.areaCode), ['01100', '01202']);
  assert.throws(() => readDeductions(rows(99)), /合計が合わない/);
  assert.throws(() => readDeductions(rows(10.5, null)), /数値でない/);
});

test('市区町村マスタと 1 対 1 でなければ止まり、年の中で順位を付ける', () => {
  const rows = [{ areaCode: '01100', yearCode: '2025', value: 1 }, { areaCode: '01202', yearCode: '2025', value: 2 }];
  const names = new Map([['01100', '札幌市'], ['01202', '函館市']]);
  const base = { metricKey: 'x', names, unit: '円', yearSuffix: '年度', recipe: {}, generatedAt: '2026-12-24T00:00:00Z' };
  assert.deepEqual(buildPayload({ ...base, rows }).rows.map((row) => row.rank), [2, 1]);
  assert.throws(() => buildPayload({ ...base, rows: rows.slice(1) }), /マスタは 2/);
});
