#!/usr/bin/env node
/**
 * 総務省「ふるさと納税に関する現況調査」から、市区町村ごとの受入額 (2008年度〜) と市町村民税の控除額を作る。
 *
 * 都道府県版 (packages/ops/src/themes/ingest-furusato-donations.mjs) と同じ 3 つの原本を SHA-256 で固定して読む。
 *   履歴表 — 市区町村の受入額 (千円)。県の「市町村合計」と合計が一致し、最新年度は団体ごとに受入額の表 (円) と一致する
 *   控除表 — 市町村民税の控除額 (円・推計値を含む)。1,741 市区町村の合計が原表の総計と一致する
 * 原本が差し替わったら SHA-256 の照合で止まる。
 *
 * 使い方: node --import tsx packages/ops/src/open-data/ingest-furusato-municipalities.mjs [--write-local] --out <報告>
 * 書く先は手元の観測値の置き場 (.local/r2) だけ。R2 へは external-metric-ingest.yml が報告のキーだけを上げる。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { isPrefectureAreaCode, to2DigitPrefCode } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { resolveMetricRecipe } from '../data/lib/stats-values-writer.mjs';
import { assignRanks } from './ingest-local-finance-years.mjs';
import { ROOT, sha256, writeJson } from './lib/contracts.mjs';

const require = createRequire(import.meta.url);

export const DONATION_KEY = 'furusato-donation-amount-city';
export const DEDUCTION_KEY = 'furusato-tax-deduction-city';
const MUNICIPALITY_COUNT = 1741;
const FIRST_FISCAL_YEAR = 2008;
const LATEST_FISCAL_YEAR = 2025;
const TAX_YEAR = '2026';
const YEN_PER_THOUSAND = 1000;
const HISTORY = { firstRow: 5, firstAmountColumn: 3, columnsPerYear: 2 };
const RECEIPTS = { firstRow: 14, amountColumn: 5 };
const DEDUCTIONS = { firstRow: 19, amountColumn: 57 };
const SOURCES = {
  receipts: { file: '001084989.xlsx', sheet: 'Sheet1', sha256: 'e6299d05a172f00472971f1684f250cb38da4fd596408f03f333a0c1bc5452e2' },
  history: { file: '001084990.xlsx', sheet: '各団体一覧', sha256: '516c6cd0efcb53e82aead1b7a13a404d3ca74a8ef68af17af0406b6cd7f77407' },
  deductions: { file: '001085012.xlsx', sheet: '集計表', sha256: '157ec580017313a607c34bd46899b77c9136485865548ded2ee7a3b6bed90b5b' },
};

const cell = (row, column) => {
  const value = row.getCell(column).value;
  return value && typeof value === 'object' && 'result' in value ? value.result : value;
};
const amount = (value, where) => {
  assert.ok(typeof value === 'number' && Number.isFinite(value) && value >= 0, `数値でない: ${where} ${JSON.stringify(value)}`);
  return value;
};
/** 原表の県の合計は千円に丸めた年がある (2024年度の県) ので、千円までの差は丸めとみなす */
const near = (a, b, where, tolerance = 1) => assert.ok(Math.abs(a - b) <= Math.max(tolerance, Math.abs(b) * 1e-9), `合計が合わない: ${where} ${a} と ${b}`);
/** 団体コード (検査数字つき。先頭の 0 が落ちた数値) を 5 桁にする */
const areaCodeOf = (value) => String(value).padStart(6, '0').slice(0, 5);

/** 受入額の表から、県名|市区町村名 → { areaCode, 円 }。都道府県自身の行は除く */
export function readReceipts(sheet) {
  const result = new Map();
  for (let r = RECEIPTS.firstRow; r <= sheet.rowCount; r += 1) {
    const row = sheet.getRow(r);
    const areaCode = areaCodeOf(cell(row, 1));
    if (isPrefectureAreaCode(areaCode)) continue;
    const key = `${cell(row, 2)}|${cell(row, 3)}`;
    assert.ok(!result.has(key), `市区町村が重複: ${key}`);
    result.set(key, { areaCode, yen: amount(cell(row, RECEIPTS.amountColumn), key) });
  }
  return result;
}

/** 履歴表 (千円) を円にして、市区町村 × 年度の行にする。県ごとの市町村合計・最新年度の受入額の表と照合する */
export function readHistory(sheet, receipts) {
  const years = Array.from({ length: LATEST_FISCAL_YEAR - FIRST_FISCAL_YEAR + 1 }, (_, i) => FIRST_FISCAL_YEAR + i);
  const column = (year) => HISTORY.firstAmountColumn + (year - FIRST_FISCAL_YEAR) * HISTORY.columnsPerYear;
  const rows = [];
  let pending = new Map(years.map((year) => [year, 0]));
  let checkedTotals = 0;
  for (let r = HISTORY.firstRow; r <= sheet.rowCount; r += 1) {
    const row = sheet.getRow(r);
    const [first, name] = [cell(row, 1), cell(row, 2)];
    if (first === '市町村合計') {
      for (const year of years) near(pending.get(year), amount(cell(row, column(year)), `${r} 行目`) * YEN_PER_THOUSAND, `${r} 行目 ${year}年度`, YEN_PER_THOUSAND);
      pending = new Map(years.map((year) => [year, 0]));
      checkedTotals += 1;
      continue;
    }
    if (!name) continue;
    const receipt = receipts.get(`${first}|${name}`);
    assert.ok(receipt, `受入額の表に無い市区町村: ${first} ${name}`);
    for (const year of years) {
      const yen = Math.round(amount(cell(row, column(year)), `${first} ${name} ${year}年度`) * YEN_PER_THOUSAND);
      pending.set(year, pending.get(year) + yen);
      rows.push({ areaCode: receipt.areaCode, yearCode: String(year), value: yen });
      if (year === LATEST_FISCAL_YEAR) near(yen, receipt.yen, `${first} ${name} ${year}年度`);
    }
  }
  return { rows, checkedTotals };
}

/** 控除表から、市区町村ごとの市町村民税の控除額 (円)。総計の行と照合する */
export function readDeductions(sheet) {
  const rows = [];
  let total = null;
  for (let r = DEDUCTIONS.firstRow; r <= sheet.rowCount; r += 1) {
    const row = sheet.getRow(r);
    const code = cell(row, 1);
    if (typeof code === 'number') rows.push({ areaCode: areaCodeOf(code), yearCode: TAX_YEAR, value: amount(cell(row, DEDUCTIONS.amountColumn), `${r} 行目`) });
    else if (cell(row, 2) === '総計') total = amount(cell(row, DEDUCTIONS.amountColumn), '総計');
  }
  assert.ok(total !== null, '総計の行が無い');
  near(rows.reduce((sum, row) => sum + row.value, 0), total, '控除額の総計');
  return rows;
}

/** 市区町村マスタと 1 対 1 に照合し、観測値のファイルの形にする */
export function buildPayload({ metricKey, rows, names, unit, yearSuffix, recipe, generatedAt }) {
  const codes = new Set(rows.map((row) => row.areaCode));
  assert.equal(codes.size, names.size, `${metricKey}: ${codes.size} 市区町村 (マスタは ${names.size})`);
  for (const code of codes) assert.ok(names.has(code), `${metricKey}: マスタに無い市区町村 ${code}`);
  const years = [...new Set(rows.map((row) => row.yearCode))].sort();
  assert.equal(rows.length, codes.size * years.length, `${metricKey}: 市区町村 × 年の行が欠けているか重複している`);
  const ranked = assignRanks(rows.map((row) => ({
    areaCode: row.areaCode, areaName: names.get(row.areaCode), yearCode: row.yearCode, yearName: `${row.yearCode}${yearSuffix}`,
    value: row.value, unit, rank: null, prefectureCode: to2DigitPrefCode(row.areaCode),
  })));
  return {
    metricKey, entityKind: 'city', rows: ranked,
    meta: { generatedAt, rowCount: ranked.length, areaCount: codes.size, yearRange: [years[0], years.at(-1)], recipe },
  };
}

async function loadSheet({ file, sheet, sha256: expected }) {
  const response = await fetch(`https://www.soumu.go.jp/main_content/${file}`, { signal: AbortSignal.timeout(60000) });
  assert.ok(response.ok, `HTTP ${response.status} ${file}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(sha256(bytes), expected, `${file}: 原本が差し替わった。列と範囲を確かめ直してから SHA-256 を更新する`);
  const book = new (require('exceljs').Workbook)();
  await book.xlsx.load(/** @type {any} */ (bytes));
  return book.getWorksheet(sheet);
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: { 'write-local': { type: 'boolean', default: false }, out: { type: 'string' } } });
  const { buildMunicipalityEntityPolicy, listPublishableMunicipalities } = await import('@stats47/area');
  const names = new Map(listPublishableMunicipalities(buildMunicipalityEntityPolicy()).map((city) => [city.code, city.name]));
  assert.equal(names.size, MUNICIPALITY_COUNT);
  const [receiptSheet, historySheet, deductionSheet] = await Promise.all([SOURCES.receipts, SOURCES.history, SOURCES.deductions].map(loadSheet));
  const history = readHistory(historySheet, readReceipts(receiptSheet));
  const generatedAt = new Date().toISOString();
  const files = [
    { metricKey: DONATION_KEY, rows: history.rows, yearSuffix: '年度' },
    { metricKey: DEDUCTION_KEY, rows: readDeductions(deductionSheet), yearSuffix: '年度課税' },
  ].map((input) => {
    const payload = buildPayload({ ...input, names, unit: '円', recipe: resolveMetricRecipe(input.metricKey), generatedAt });
    const content = `${JSON.stringify(payload, null, 2)}\n`;
    const key = statsR2Key(input.metricKey, 'city');
    if (options['write-local']) {
      fs.mkdirSync(path.dirname(path.join(ROOT, '.local/r2', key)), { recursive: true });
      fs.writeFileSync(path.join(ROOT, '.local/r2', key), content);
    }
    const cityCountsByYear = {};
    for (const row of payload.rows) cityCountsByYear[row.yearCode] = (cityCountsByYear[row.yearCode] ?? 0) + 1;
    return { key, sha256: sha256(content), preservedNullRows: 0, cityCountsByYear };
  });
  const report = { status: 'PASS', generatedAt, localStaged: options['write-local'], metrics: files.length, files, sourceChecks: { prefectureTotals: history.checkedTotals } };
  if (options.out) writeJson(path.resolve(ROOT, options.out), report);
  console.log(JSON.stringify(report, null, 1));
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
