/**
 * 官公庁の公開ファイル (CSV・xlsx・xls) から、県別の値を取り出す読み取り。
 * どれも見出しの文言か列名を確かめ、想定と違えば落とす (列を黙って読み違えない)。
 * 値の欠けを 0 に置き換えない。呼ぶのは ingest-source-files.mjs。
 */
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { readXls } from '../../data/lib/read-xls.mjs';
import { assertRiceLayout } from './parse-rice-crop.mjs';

const squash = (value) => String(value ?? '').replace(/[\s　]+/g, '');
export const shortName = (prefName) => (prefName === '北海道' ? prefName : prefName.slice(0, -1));

export function cellValue(cell) {
  let value = cell?.value;
  if (value && typeof value === 'object') value = value.result ?? value.richText?.map((t) => t.text).join('') ?? cell.result ?? null; // 数式の結果が 0 のとき value に result が無い
  return value ?? null;
}

/** 国立健康危機管理研究機構 IDWR の定点累積 CSV (Shift_JIS)。インフルエンザの累積と定点当たりを 47 県と総数で返す。 */
export function parseIdwrInfluenza(bytes) {
  const lines = new TextDecoder('shift_jis', { fatal: true }).decode(bytes).split(/\r\n|\r|\n/).filter(Boolean)
    .map((line) => line.split(',').map((v) => v.replace(/^"|"$/g, '')));
  const period = lines[1]?.[0] ?? '';
  const header = lines.findIndex((row) => row[1] === 'インフルエンザ');
  assert.ok(header >= 0, 'IDWR: インフルエンザ column not found in column 2');
  assert.deepEqual(lines[header + 1].slice(1, 3), ['累積', '定当'], 'IDWR: column order changed');
  const total = lines[header + 2];
  assert.equal(total[0], '総数', 'IDWR: total row missing');
  const rows = PREFECTURES.map((p, i) => {
    const row = lines[header + 3 + i];
    assert.equal(row?.[0], p.prefName, `IDWR: row order (${p.prefName})`);
    assert.match(row[1], /^\d+$/, `IDWR ${p.prefName}: cumulative`);
    assert.match(row[2], /^\d+(\.\d+)?$/, `IDWR ${p.prefName}: per sentinel`);
    return { areaCode: p.prefCode, count: Number(row[1]), perSentinel: Number(row[2]) };
  });
  return { period, total: { count: Number(total[1]), perSentinel: Number(total[2]) }, rows };
}

/** 農林水産省 農業集落カード 生活関連施設 (IA0005)。集落ごとの「病院・診療所まで公共交通機関」の区分を県別に数える。 */
export async function countShurakuHospitalAccess(paths) {
  const byPref = new Map();
  const seen = new Set();
  for (const file of paths) {
    const reader = new ExcelJS.stream.xlsx.WorkbookReader(file, { sharedStrings: 'cache', worksheets: 'emit', styles: 'ignore' });
    for await (const sheet of reader) {
      let n = 0;
      for await (const row of sheet) {
        n += 1;
        const at = (col) => cellValue(row.getCell(col));
        if (n === 1) {
          assert.deepEqual([at(2), at(5), at(22)], ['pref', 'rcom', '病院・診療所_所要時間_公共交通機関'], 'IA0005 header changed');
          continue;
        }
        if (String(at(5)) === '000') continue;
        const code = String(at(22));
        if (code === '…') continue;
        assert.match(code, /^[1-6]$/, `IA0005 ${at(1)}: unknown access code ${code}`);
        const key = String(at(1));
        assert.ok(!seen.has(key), `IA0005 duplicate settlement ${key}`);
        seen.add(key);
        const pref = String(at(2));
        const counts = byPref.get(pref) ?? { total: 0, over30: 0, unmeasurable: 0 };
        counts.total += 1;
        if (code === '3' || code === '4' || code === '5') counts.over30 += 1;
        if (code === '6') counts.unmeasurable += 1;
        byPref.set(pref, counts);
      }
    }
  }
  return byPref;
}

/** 同じ農業集落カードの SA7012 の県計行 (市区町村 000・旧市区町村 00・集落 000) の集落数。IA0005 の分母と突き合わせる。 */
export async function readShurakuPrefectureTotals(file) {
  const totals = new Map();
  const reader = new ExcelJS.stream.xlsx.WorkbookReader(file, { sharedStrings: 'cache', worksheets: 'emit', styles: 'ignore' });
  for await (const sheet of reader) {
    for await (const row of sheet) {
      const at = (col) => String(cellValue(row.getCell(col)) ?? '');
      if (at(3) === '000' && at(4) === '00' && at(5) === '000') totals.set(at(2), Number(at(11)));
    }
  }
  return totals;
}

/**
 * 総務省「財政状況資料集」の 1 県の xlsx。公会計指標分析の表から、当該団体の有形固定資産減価償却率 (年度ごと) を返す。
 * 返すキーは西暦 (R02 → 2020)。表の県名が期待と違えば落とす。
 */
export async function parseDepreciationRate(file, prefName) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  const first = workbook.worksheets[0];
  let named = false;
  first.eachRow((row, n) => { if (n < 6) row.eachCell((c) => { if (squash(cellValue(c)) === prefName) named = true; }); });
  assert.ok(named, `${prefName}: prefecture name not found in ${first.name}`);
  const sheet = workbook.getWorksheet('公会計指標分析・財政指標組合せ分析表');
  assert.ok(sheet, `${prefName}: 公会計指標分析 sheet missing`);
  let header;
  let values;
  sheet.eachRow((row, n) => {
    if (values) return;
    if (/^R\d\d$/.test(String(cellValue(row.getCell('BP'))))) header = n;
    if (squash(cellValue(row.getCell('AN'))) === '当該団体値' && squash(cellValue(row.getCell('BB'))) === '有形固定資産減価償却率') values = n;
  });
  assert.ok(header && values, `${prefName}: 有形固定資産減価償却率 row missing`);
  const result = new Map();
  for (const column of ['BP', 'BX', 'CF', 'CN', 'CV']) {
    const label = String(cellValue(sheet.getRow(header).getCell(column)));
    const value = cellValue(sheet.getRow(values).getCell(column));
    assert.match(label, /^R\d\d$/, `${prefName}: year label ${label}`);
    assert.ok(typeof value === 'number' && value > 0 && value < 100, `${prefName} ${label}: rate ${value}`);
    result.set(String(2018 + Number(label.slice(1))), value);
  }
  return result;
}

/**
 * 全国学力・学習状況調査の県別ファクトシート 1 本から、1 設問の「当てはまる (1)」「どちらかといえば当てはまる (2)」を返す。
 * 行の並びは 県の人数・県の割合・全国の人数 (空)・全国の割合。
 */
export function extractNierQuestion(sheet, question) {
  const rows = [];
  sheet.eachRow((row, n) => { if (String(cellValue(row.getCell(3))) === question) rows.push(n); });
  assert.equal(rows.length, 4, `NIER: expected 4 rows for ${question}, got ${rows.length}`);
  assert.deepEqual([7, 8, 9, 10].map((c) => squash(cellValue(sheet.getRow(11).getCell(c)))), ['１', '２', '３', '４'], 'NIER choice header');
  const read = (n) => [7, 8, 9, 10, 27, 28].map((c) => Number(cellValue(sheet.getRow(n).getCell(c)) ?? 0));
  const [counts, rates, national] = [read(rows[0]), read(rows[1]), read(rows[3])];
  for (const v of [...counts, ...rates, ...national]) assert.ok(Number.isFinite(v) && v >= 0, `NIER: non-numeric cell (${question})`);
  const respondents = counts.reduce((a, b) => a + b, 0);
  assert.ok(respondents > 0, 'NIER: no respondents');
  return {
    positive: counts[0] + counts[1],
    respondents,
    rate: Math.round((rates[0] + rates[1]) * 10) / 10,
    nationalRate: Math.round((national[0] + national[1]) * 10) / 10,
  };
}

/** 作物統計 水稲の累年表から、主食用作付面積と作況単収指数の列を読む (作付面積などの列は parse-rice-crop.mjs)。 */
export function parseRiceExtras(buffer, expectedName) {
  const [sheet] = readXls(buffer);
  assertRiceLayout(sheet, expectedName);
  const head = (row, col) => squash(sheet.rows.get(row)?.get(col));
  assert.equal(head(4, 2), '主食用作付面積', 'column 2 is not 主食用作付面積');
  assert.equal(head(7, 2), 'ha');
  assert.equal(head(5, 31), '10a当たり平均収量', 'column 31 is not 10a当たり平均収量');
  assert.equal(head(5, 33), '作況単収指数', 'column 33 is not 作況単収指数');
  assert.match(head(5, 29), /生産者が使用しているふるい目幅で選別/, 'column 29 is not the producer sieve');
  assert.equal(head(6, 29), '10a当たり収量');
  const years = new Map();
  for (const [row, cols] of [...sheet.rows].sort((a, b) => a[0] - b[0])) {
    if (row < 8) continue;
    const m = /\((\d{4})\)/.exec(String(cols.get(0) ?? ''));
    if (!m) continue;
    assert.ok(!years.has(m[1]), `${expectedName}: duplicate year ${m[1]}`);
    const pick = (col) => (typeof cols.get(col) === 'number' ? cols.get(col) : null);
    years.set(m[1], { staplePlantedArea: pick(2), producerYield: pick(29), averageYield: pick(31), yieldIndex: pick(33) });
  }
  return years;
}

/** 農林水産省の都道府県別食料自給率 xlsx の「生産額ベース」の表。県の短い名前 → 年度 (西暦) → ％。 */
export async function parseFoodProductionRate(file) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(file);
  const sheet = workbook.getWorksheet('HP（生産額推移）');
  assert.ok(sheet, 'sheet HP（生産額推移） missing');
  assert.match(String(cellValue(sheet.getRow(1).getCell(2))), /生産額ベース/);
  const label = (year) => {
    const era = year < 2019 ? String(year - 1988) : year === 2019 ? '元' : String(year - 2018).replace(/\d/g, (d) => '０１２３４５６７８９'[d]);
    return `${era}年度`;
  };
  const columns = [];
  for (let year = 1998, col = 3; year <= 2024; year++, col++) {
    const text = squash(cellValue(sheet.getRow(5).getCell(col)));
    assert.equal(text, year === 2024 ? `${label(year)}(概算値)` : label(year), `column ${col} year label`);
    columns.push([String(year), col]);
  }
  const result = new Map();
  PREFECTURES.forEach((p, i) => {
    const row = sheet.getRow(7 + i);
    const name = shortName(p.prefName);
    assert.equal(squash(cellValue(row.getCell(2))), name, `row ${7 + i} prefecture`);
    result.set(name, new Map(columns.map(([year, col]) => {
      const value = cellValue(row.getCell(col));
      assert.ok(typeof value === 'number' && value >= 0, `${name} ${year}: value ${value}`);
      return [year, value];
    })));
  });
  return result;
}

/** 気象庁の地上観測 平年値 (月・年別) の CSV 1 地点から、要素の月値 12 と年値を日数で返す (原本の単位は 0.1 日)。 */
export function parseNormalElement(text, element) {
  const line = text.split(/\r?\n/).map((l) => l.split(',').map((v) => v.trim())).find((row) => row[2] === element);
  assert.ok(line, `normal element ${element} missing`);
  assert.deepEqual(line.slice(3, 6), ['30', '1991', '2020'], `element ${element}: statistics period`);
  const months = [];
  for (let m = 0; m < 12; m++) months.push(Number(line[6 + m * 2]) / 10);
  const annual = Number(line[30]) / 10;
  assert.equal(line[31], '8', `element ${element}: annual remark ${line[31]} (not a normal value)`);
  assert.ok(Math.abs(months.reduce((a, b) => a + b, 0) - annual) <= 0.65, `element ${element}: months do not add up to the annual value`);
  return { months, annual };
}
