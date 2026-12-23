import assert from 'node:assert/strict';
import test from 'node:test';
import ExcelJS from 'exceljs';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { parseUsForcesArea, readCareInsuranceColumn, readGenericDrugShares, readPrefectureRows } from '../lib/parse-estat-files.mjs';
import { shortName } from '../lib/parse-source-tables.mjs';

function careWorkbook({ national = 47 * 10 } = {}) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('02T');
  sheet.getCell('A1').value = '第２表　都道府県別　第１号被保険者数（年度末現在）';
  sheet.getRow(5).values = ['都道府県', '計', '８５歳以上'];
  PREFECTURES.forEach((p, i) => { sheet.getRow(6 + i).values = [p.prefName, 10, 3]; });
  sheet.getRow(6 + 47).values = ['全国計', national, 141];
  return workbook;
}
const care = { title: /^第2表都道府県別第1号被保険者数/, column: '計' };

test('県の合計が全国計と一致する表だけを読む', () => {
  assert.equal(readCareInsuranceColumn(careWorkbook(), care).national, 470);
  assert.throws(() => readCareInsuranceColumn(careWorkbook({ national: 471 }), care), /sum of prefectures/);
});

function genericWorkbook({ prefectureShare = 90, month = 202603 } = {}) {
  const workbook = new ExcelJS.Workbook();
  PREFECTURES.forEach((p, i) => {
    const sheet = workbook.addWorksheet(`${i + 1}`);
    sheet.getCell(3, 12).value = month;
    sheet.getCell(5, 1).value = shortName(p.prefName);
    sheet.getCell(8, 9).value = shortName(p.prefName);
    sheet.getCell(8, 12).value = prefectureShare;
    [80, 95].forEach((v, k) => { sheet.getCell(9 + k, 10).value = `0110${k}`; sheet.getCell(9 + k, 12).value = v; });
  });
  return workbook;
}

test('後発医薬品の県計は市町村の最小と最大の間にあり、指定した月の列から読む', () => {
  assert.deepEqual(readGenericDrugShares(genericWorkbook(), '202603')[46], { value: 90, cities: 2 });
  assert.throws(() => readGenericDrugShares(genericWorkbook({ prefectureShare: 96 }), '202603'));
  assert.throws(() => readGenericDrugShares(genericWorkbook({ month: 202602 }), '202603'), /matched 0 columns/);
});

test('米軍専用施設の面積は公表の割合と合うときだけ受け取る', () => {
  const csv = (okinawaShare) => ['都道府県名,面積（千㎡）,全体面積に占める割合',
    ...PREFECTURES.map((p, i) => (i === 46 ? `${p.prefName},75,${okinawaShare}` : i === 1 ? `${p.prefName},25,25.00%` : `${p.prefName},0,0`))].join('\r\n');
  assert.equal(parseUsForcesArea(csv('75.00%')).total, 100);
  assert.throws(() => parseUsForcesArea(csv('70.27%')), /share of 沖縄県/);
});

function rowsWorkbook({ national = 48, header = '人数' } = {}) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('1');
  sheet.getRow(2).values = ['県', header];
  PREFECTURES.forEach((p, i) => { sheet.getRow(4 + i).values = [shortName(p.prefName), 1]; });
  sheet.getRow(60).values = ['その他', 1];
  sheet.getRow(61).values = ['合　計', national];
  return workbook;
}
const rowsSpec = { headers: [[2, 2, '人数']], nameColumn: 1, total: '合計', columns: [2], extra: ['その他'] };

test('県名で行を探す表は、見出しと全国の合計が合うときだけ読む', () => {
  assert.equal(readPrefectureRows(rowsWorkbook(), rowsSpec).prefectures.length, 47);
  assert.throws(() => readPrefectureRows(rowsWorkbook({ national: 49 }), rowsSpec), /sum of column 2/);
  assert.equal(readPrefectureRows(rowsWorkbook({ national: 49 }), { ...rowsSpec, rounding: 1 }).national[0], 49);
  assert.throws(() => readPrefectureRows(rowsWorkbook({ header: '割合' }), rowsSpec), /header 2,2/);
});
