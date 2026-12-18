import assert from 'node:assert/strict';
import test from 'node:test';
import ExcelJS from 'exceljs';
import { CARD_FIELDS, parseCardWorkbook, parseKenzenkaBaseFigures } from '../lib/parse-settlement-card.mjs';
import { assertMatchesBaseFigures, listRevisionsAndJumps } from '../ingest-settlement-card.mjs';

/** 見出しと値を想定の番地に置いた 1 団体のカード。 */
async function cardBook({ shiftLabel = null } = {}) {
  const wb = new ExcelJS.Workbook();
  wb.addWorksheet('目次');
  const ws = wb.addWorksheet('2札幌市');
  ws.getCell('D2').value = '令和6年度';
  ws.getCell('BZ7').value = '北海道';
  ws.getCell('CK7').value = '札幌市';
  ws.getCell('DB2').value = '政令指定都市';
  CARD_FIELDS.forEach(([key, labelAddr, label, cur, prev], i) => {
    ws.getCell(labelAddr).value = key === shiftLabel ? '別の項目' : label.split('').join(' ');
    ws.getCell(cur).value = key === 'realDeficitRatio' ? '-' : i + 0.5;
    if (prev) ws.getCell(prev).value = { formula: 'X1', result: i + 1 };
  });
  return Buffer.from(await wb.xlsx.writeBuffer());
}

test('見出しが想定の番地にあれば当年度と前年度を読み、「-」は null にする', async () => {
  const [s] = await parseCardWorkbook(await cardBook());
  assert.equal(s.name, '札幌市');
  assert.equal(s.current.revenueTotal, 0.5);
  assert.equal(s.previous.revenueTotal, 1);
  assert.equal(s.current.realDeficitRatio, null);
  assert.ok(!('currentBalanceRatio' in s.previous));
});

test('見出しがずれたシートは値を読まずに落とす (別の行の数字を黙って採らない)', async () => {
  await assert.rejects(parseCardWorkbook(await cardBook({ shiftLabel: 'futureBurdenRatio' })), /将来負担比率/);
});

test('基礎数値の団体コードが数値で入っていても先頭の 0 を戻す', async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sheet1');
  ['バージョン', '地方公共団体コード', '都道府県名', '市区町村名', '団体区分', '実質赤字比率', '連結実質赤字比率', '実質公債費比率', '将来負担比率', '標準財政規模']
    .forEach((h, i) => { ws.getCell(3, i + 1).value = h; });
  ws.addRow(['Ver', 11002, '北海道', '札幌市', 2, '-', '-', 3.2, 22.2, 564838895]);
  const [row] = await parseKenzenkaBaseFigures(Buffer.from(await wb.xlsx.writeBuffer()));
  assert.equal(row.areaCode, '01100');
  assert.equal(row.realDebtServiceRatio, 3.2);
});

const card = (rds, extra = {}) => ({ areaCode: '12223', prefName: '千葉県', name: '鴨川市',
  current: { realDebtServiceRatio: rds, futureBurdenRatio: 50, standardFiscalScale: 100, ...extra }, previous: {} });

test('基礎数値との違いは、値の組まで登録した訂正だけ通して基礎数値を採り、それ以外は止まる', () => {
  const base = [{ prefName: '千葉県', name: '鴨川市', realDebtServiceRatio: 9.9, futureBurdenRatio: 50, standardFiscalScale: 100.4 }];
  const known = new Map([['千葉県|鴨川市', card(9.8)]]);
  const r = assertMatchesBaseFigures('2023', known, base);
  assert.equal(known.get('千葉県|鴨川市').current.realDebtServiceRatio, 9.9);
  assert.equal(r.corrected.length, 1);
  assert.throws(() => assertMatchesBaseFigures('2023', new Map([['千葉県|鴨川市', card(9.7)]]), base), /1 件違う/);
  assert.throws(() => assertMatchesBaseFigures('2024', new Map([['千葉県|鴨川市', card(9.8)]]), base), /1 件違う/);
});

test('前年度の列が前年度のカードと違えば訂正として一覧に出す', () => {
  const prev = new Map([['k', { ...card(6.1), current: { ...card(6.1).current, fiscalStrengthIndex: 0.5 } }]]);
  const cur = new Map([['k', { ...card(5), previous: { realDebtServiceRatio: 1.6 }, current: { ...card(5).current, fiscalStrengthIndex: 0.7 } }]]);
  const { revisions, jumps } = listRevisionsAndJumps(cur, prev);
  assert.deepEqual(revisions.map((r) => [r.previousCard, r.laterCard]), [[6.1, 1.6]]);
  assert.deepEqual(jumps.map((j) => j.field).sort(), ['fiscalStrengthIndex']);
});
