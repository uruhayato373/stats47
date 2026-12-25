import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { DOMESTIC_HISTORY_SOURCES, extractDomesticHistory, extractTourismConsumption, FIELDS } from '../ingest-tourism-consumption.mjs';

const require = createRequire(import.meta.url);
const ExcelJS = require('exceljs');
const prefectures = require('../../../../area/mirror/prefectures.cjs').PREFECTURES;
const METRO = new Set(['11000', '12000', '13000', '14000', '23000', '26000', '27000', '28000']);

/** 合計が固定値 (FIELDS.regionalSum) になる 47 県の消費額。単価は県ごとに変え、訪問者数は割り戻す。 */
function workbook(field) {
  const base = field.source === 'domestic' ? 4000 : 1000;
  const rows = prefectures.map((pref, i) => {
    const amount = i < 46 ? base : field.regionalSum - base * 46;
    const price = 2 + i / 10;
    return { pref, amount, price, visitors: amount / price };
  });
  const book = new ExcelJS.Workbook();
  const [visits, prices, amounts] = ['表1-1', '表1-2', '表1-3'].map((name) => book.addWorksheet(name));
  for (const sheet of [visits, prices, amounts]) {
    sheet.getCell('A1').value = `【${field.population}】`;
    sheet.getCell('A5').value = '2025年（令和7年）暦年';
    sheet.getCell('B3').value = '都道府県（47区分）別【全目的】';
    sheet.getCell('B8').value = '訪問地';
    rows.forEach(({ pref }, i) => {
      sheet.getCell(`A${i + 9}`).value = i + 1;
      sheet.getCell(`B${i + 9}`).value = pref.prefName;
    });
  }
  visits.getCell(`${field.priceColumn}5`).value = '（単位：万円／人）';
  prices.getCell('J5').value = '（単位：万円／人）';
  amounts.getCell('J5').value = '（単位：億円）';
  amounts.getCell('C6').value = '旅行消費額注1';
  amounts.getCell('B55').value = prefectures[46].prefName;
  amounts.getCell('B56').value = '都道府県間交通費';
  amounts.getCell('C56').value = 100;
  amounts.getCell('A58').value = '都道府県間交通費は含まれない。訪問地収入分が含まれる';
  visits.getCell('A59').value = '宿泊客および日帰り客が含まれる';
  const metro = rows.filter(({ pref }) => METRO.has(pref.prefCode)).reduce((a, r) => a + r.amount, 0);
  amounts.getCell('C59').value = metro;
  amounts.getCell('C60').value = field.regionalSum - metro;
  rows.forEach(({ amount, price, visitors }, i) => {
    const row = i + 9;
    amounts.getCell(`C${row}`).value = amount;
    for (let c = 4; c <= 10; c++) amounts.getRow(row).getCell(c).value = c === 4 ? amount : 0;
    prices.getCell(`C${row}`).value = price;
    visits.getCell(`${field.priceColumn}${row}`).value = price;
    visits.getCell(`E${row}`).value = visitors;
    visits.getCell(`${field.source === 'domestic' ? 'C' : 'F'}${row}`).value = 200 + i;
  });
  return { book, rows };
}

function fixture() {
  const [domestic, inbound] = FIELDS.map(workbook);
  const pdf = inbound.rows.map(({ pref, amount }) => `${pref.prefName} 1 1.0 ${Math.round(amount)} 1.0`).join('\n');
  const texts = {
    domesticOverview: '2025年年間値(確報) 26兆7,845億円',
    inboundOverview: `2025年暦年の調査結果(確報) 9兆4,549億円 クルーズ客以外の訪日外国人 都道府県間交通費 訪問地不明 全国の訪日外国人旅行消費額とは一致しない 86,419 94,110\f2025年暦年地域調査結果\n${pdf}`,
    domesticMethods: '日本国内居住者 無作為抽出 団体・パックツアー料金の10% 旅行前後支出 旅行会社マージン 都道府県別泊数に応じて配分',
    inboundMethods: 'B1地域調査 訪日外客数 都道府県別泊数に応じて配分 都道府県間の交通費 訪問地不明の支出',
    inboundReport: '1年以上の滞在者 永住者の配偶者等及び定住者 出入国空海港の所在地が含まれ',
  };
  return { workbooks: { domestic: domestic.book, inbound: inbound.book }, texts };
}

test('outputs the unit price of table 1-2 column C per destination', () => {
  const { workbooks, texts } = fixture();
  const { outputs } = extractTourismConsumption(workbooks, texts);
  for (const field of FIELDS) {
    const output = outputs.find((o) => o.metricKey === field.priceKey);
    assert.equal(output.unit, '万円');
    assert.equal(output.rows.length, 47);
    assert.equal(output.rows[0].value, 2);
    assert.equal(output.rows[46].value, 2 + 46 / 10);
  }
});

for (const [name, source, sheet, cell, value] of [
  ['price unit of table 1-2', 'domestic', '表1-2', 'J5', '（単位：円／人）'],
  ['price unit of table 1-1', 'inbound', '表1-1', 'G5', '（単位：円／人）'],
  ['price differing between tables', 'domestic', '表1-2', 'C9', 2.5],
]) {
  test(`rejects ${name}`, () => {
    const { workbooks, texts } = fixture();
    workbooks[source].getWorksheet(sheet).getCell(cell).value = value;
    assert.throws(() => extractTourismConsumption(workbooks, texts));
  });
}

/** 1 年分の日本人の表。年の見出しだけを差し替える。 */
function historyWorkbooks() {
  const eras = { 2018: '平成30', 2019: '令和元', 2020: '令和2', 2021: '令和3', 2022: '令和4', 2023: '令和5', 2024: '令和6' };
  return Object.fromEntries(Object.keys(DOMESTIC_HISTORY_SOURCES).map((year) => {
    const { book } = workbook(FIELDS[0]);
    for (const sheet of book.worksheets) sheet.getCell('A5').value = `${year}年（${eras[year]}年）暦年`;
    return [year, book];
  }));
}

test('reads every pinned year of domestic destination expenditure', () => {
  const years = extractDomesticHistory(historyWorkbooks());
  assert.deepEqual(years.map((y) => y.year), ['2018', '2019', '2020', '2021', '2022', '2023', '2024']);
  for (const year of years) assert.equal(year.rows.length, 47);
});

for (const [name, sheet, cell, value] of [
  ['a table of another year', '表1-3', 'A5', '2025年（令和7年）暦年'],
  ['a missing amount instead of treating it as zero', '表1-3', 'C9', null],
  ['fee items that do not add up to the total', '表1-3', 'D9', 1],
  ['visitors times price far from the amount', '表1-1', 'E9', 1],
  ['a different amount unit', '表1-3', 'J5', '（単位：百万円）'],
]) {
  test(`history rejects ${name}`, () => {
    const workbooks = historyWorkbooks();
    workbooks[2021].getWorksheet(sheet).getCell(cell).value = value;
    assert.throws(() => extractDomesticHistory(workbooks));
  });
}
