import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { readSchoolHealthTable } from '../lib/parse-school-health.mjs';
import ExcelJS from 'exceljs';
import iconv from 'iconv-lite';
import JSZip from 'jszip';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { DATASETS, FILES, STATIONS, assertRows, assertSources, loadMetricConfig, resolveFiles } from '../ingest-source-files.mjs';
import { countSundayRegistered } from '../lib/parse-sunday-hours.mjs';
import { countTrafficShares } from '../lib/parse-traffic-shares.mjs';
import {
  countShurakuHospitalAccess, extractNierQuestion, parseDepreciationRate, parseFoodProductionRate,
  parseIdwrInfluenza, parseNormalElement, shortName,
} from '../lib/parse-source-tables.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'source-files-'));

async function zipFile(dir, name, member, rows) {
  const zip = new JSZip();
  zip.file(member, rows.map((r) => r.join(',')).join('\n'));
  const file = path.join(dir, name);
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer' }));
  return file;
}

/** ExcelJS の書き出しは workbook.xml がシートより後ろに並び、逐次読みが落ちる。原本と同じ順に詰め直す。 */
async function workbookFirst(file) {
  const source = await JSZip.loadAsync(fs.readFileSync(file));
  const head = ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml', 'xl/styles.xml'];
  const names = [...head.filter((n) => source.file(n)), ...Object.keys(source.files).filter((n) => !head.includes(n) && !source.files[n].dir)];
  const zip = new JSZip();
  for (const name of names) zip.file(name, await source.file(name).async('nodebuffer'), { createFolders: false });
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer' }));
}

async function xlsxFile(dir, name, sheets) {
  const workbook = new ExcelJS.Workbook();
  for (const [sheetName, cells] of sheets) {
    const sheet = workbook.addWorksheet(sheetName);
    for (const [address, value] of cells) sheet.getCell(address).value = value;
  }
  const file = path.join(dir, name);
  await workbook.xlsx.writeFile(file);
  return file;
}

const DAYS = ['月', '火', '水', '木', '金', '土', '日', '祝'];
const hours = (id, times) => [id, ...DAYS.flatMap((d) => times[d] ?? ['', ''])];

test('日曜の診療時間: 00:00-00:00 と未登録は数えず、施設は 1 回だけ数える', async () => {
  const dir = tmp();
  const facilityZip = await zipFile(dir, 'f.zip', 'x_facility_info_1.csv', [
    ['ID', '都道府県コード', '毎週決まった曜日に休診（日）'],
    ['a', '01', '1'], ['b', '01', '0'], ['c', '01', '0'], ['d', '01', ''],
  ]);
  const hoursZip = await zipFile(dir, 'h.zip', 'x_speciality_hours_1.csv', [
    ['ID', ...DAYS.flatMap((d) => [`${d}_診療開始時間`, `${d}_診療終了時間`])],
    hours('a', { 日: ['09:00', '12:00'] }), hours('a', { 日: ['13:00', '17:00'] }),
    hours('b', { 日: ['00:00', '00:00'], 月: ['09:00', '12:00'] }),
    hours('c', { 月: ['09:00', '12:00'] }),
  ]);
  const row = (await countSundayRegistered({ facilityZip, hoursZip })).get('01');
  assert.deepEqual(row, { facilities: 4, withHours: 3, registered: 1, flagOpen: 1, both: 1 });
});

test('交通事故: 夜間・人対車両・自転車関与を県コードの写像で数え、表に無いコードは落とす', () => {
  const header = '都道府県コード,昼夜,事故類型,当事者種別（当事者A）,当事者種別（当事者B）';
  const csv = (lines) => iconv.encode([header, ...lines].join('\r\n'), 'shift_jis');
  const map = { 30: '13' };
  const counts = countTrafficShares(csv(['30,11,21,03,51', '30,22,01,03,61', '30,13,21,51,51', '30,23,41,52,00']), map).get('13');
  assert.deepEqual(counts, { total: 4, night: 2, pedestrian: 1, bicycle: 3 });
  assert.throws(() => countTrafficShares(csv(['99,11,21,03,03']), map), /unknown police prefecture code/);
  assert.throws(() => countTrafficShares(csv(['30,99,21,03,03']), map), /unknown daylight code/);
});

test('IDWR: 定当の列を県の順で読み、県の並びが違えば落とす', () => {
  const lines = ['累積報告数', '2025年52週', ',インフルエンザ,', ',累積,定当', '総数,47,1.00',
    ...PREFECTURES.map((p) => `${p.prefName},1,2.50`)];
  const data = parseIdwrInfluenza(iconv.encode(lines.join('\r'), 'shift_jis'));
  assert.equal(data.rows.length, 47);
  assert.deepEqual(data.rows[0], { areaCode: '01000', count: 1, perSentinel: 2.5 });
  const swapped = [...lines];
  [swapped[5], swapped[6]] = [swapped[6], swapped[5]];
  assert.throws(() => parseIdwrInfluenza(iconv.encode(swapped.join('\r'), 'shift_jis')), /row order/);
});

test('農業集落カード: 区分 3〜5 が 30 分以上、6 は計測不能、合計行と「…」は数えない', async () => {
  const dir = tmp();
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('s');
  const line = (key, pref, rcom, code) => {
    const row = Array(22).fill('');
    [row[0], row[1], row[4], row[21]] = [key, pref, rcom, code];
    return row;
  };
  sheet.addRow(line('key', 'pref', 'rcom', '病院・診療所_所要時間_公共交通機関'));
  sheet.addRow(line('t', '01', '000', '…'));
  [1, 2, 3, 4, 5, 6].forEach((code, i) => sheet.addRow(line(`k${i}`, '01', `00${i + 1}`, code)));
  sheet.addRow(line('x', '01', '007', '…'));
  const file = path.join(dir, 'ia.xlsx');
  await workbook.xlsx.writeFile(file);
  await workbookFirst(file);
  assert.deepEqual((await countShurakuHospitalAccess([file])).get('01'), { total: 6, over30: 3, unmeasurable: 1 });
});

test('学力調査の質問紙: 質問文の 4 行から人数と公表の割合を読む', () => {
  const sheet = new ExcelJS.Workbook().addWorksheet('s');
  ['１', '２', '３', '４'].forEach((v, i) => { sheet.getCell(11, 7 + i).value = v; });
  const rows = [[44, [90, 6, 3, 1]], [45, [90, 6, 3, 1]], [46, []], [47, [80.5, 15, 3, 1.5]]];
  for (const [n, values] of rows) {
    sheet.getCell(n, 3).value = '質問';
    values.forEach((v, i) => { sheet.getCell(n, 7 + i).value = v; });
  }
  assert.deepEqual(extractNierQuestion(sheet, '質問'), { positive: 96, respondents: 100, rate: 96, nationalRate: 95.5 });
  assert.throws(() => extractNierQuestion(sheet, '無い質問'), /expected 4 rows/);
});

test('平年値: 0.1 日単位を日に直し、月の合計が年と合わなければ落とす', () => {
  const line = (months, annual, remark = '8') => ['11', '47662', '1300', '30', '1991', '2020',
    ...months.flatMap((v) => [v, '8']), annual, remark].join(',');
  const months = [0, 0, 0, 0, 0, 1, 14, 30, 3, 0, 0, 0];
  assert.equal(parseNormalElement(line(months, 48), '1300').annual, 4.8);
  assert.throws(() => parseNormalElement(line(months, 90), '1300'), /do not add up/);
  assert.throws(() => parseNormalElement(line(months, 48, '5'), '1300'), /not a normal value/);
});

test('財政状況資料集: 当該団体値を年度の見出しから西暦にし、県名が違えば落とす', async () => {
  const dir = tmp();
  const columns = ['BP', 'BX', 'CF', 'CN', 'CV'];
  const cells = [['AN55', '当該団体値'], ['BB55', '有形固定資産減価償却率'],
    ...columns.flatMap((c, i) => [[`${c}50`, `R0${i + 2}`], [`${c}55`, 60 + i]])];
  const file = await xlsxFile(dir, 'x.xlsx', [['総括表', [['A2', '北海道']]], ['公会計指標分析・財政指標組合せ分析表', cells]]);
  const rates = await parseDepreciationRate(file, '北海道');
  assert.deepEqual([...rates], [['2020', 60], ['2021', 61], ['2022', 62], ['2023', 63], ['2024', 64]]);
  await assert.rejects(parseDepreciationRate(file, '青森県'), /prefecture name not found/);
});

test('食料自給率 (生産額): 年度の見出しと県の行を確かめ、1998〜2024 年度を読む', async () => {
  const dir = tmp();
  const wide = (n) => String(n).replace(/\d/g, (d) => '０１２３４５６７８９'[d]);
  const label = (y) => `${y < 2019 ? y - 1988 : y === 2019 ? '元' : wide(y - 2018)}年度`;
  const years = Array.from({ length: 27 }, (_, i) => 1998 + i);
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('HP（生産額推移）');
  sheet.getCell(1, 2).value = '都道府県別食料自給率の推移（生産額ベース）';
  years.forEach((y, i) => { sheet.getCell(5, 3 + i).value = y === 2024 ? `${label(y)}\n(概算値)` : label(y); });
  PREFECTURES.forEach((p, r) => {
    sheet.getCell(7 + r, 2).value = shortName(p.prefName);
    years.forEach((y, i) => { sheet.getCell(7 + r, 3 + i).value = r + i; });
  });
  const file = path.join(dir, 'food.xlsx');
  await workbook.xlsx.writeFile(file);
  const table = await parseFoodProductionRate(file);
  assert.equal(table.size, 47);
  assert.equal(table.get('北海道').size, 27);
  assert.equal(table.get('沖縄').get('2024'), 46 + 26);
});

test('学校保健統計: 見出しで列を選び、「-」は 0・「X」は欠け、同じ見出しの 2 列目 (1.0 未満) を読む', () => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('08-007');
  sheet.getCell(2, 1).value = '1\u300011歳（1）計';
  const header = [['裸眼視力', '計'], ['裸眼視力', '計'], ['その他の疾病・異常', 'ぜん息']];
  sheet.getCell(4, 1).value = '区分';
  sheet.getCell(5, 1).value = '区分';
  header.forEach(([a, b], i) => { sheet.getCell(4, 2 + i).value = a; sheet.getCell(5, 2 + i).value = b; });
  ['全国', ...PREFECTURES.map((p) => p.prefName)].forEach((name, i) => {
    sheet.getRow(6 + i).values = [name, 100, i === 1 ? 'X' : 50, i === 2 ? '-' : 3.5];
  });
  const sheetTitle = /^111歳\(1\)計$/;
  const eyesight = readSchoolHealthTable(workbook, { sheetTitle, columns: [/^裸眼視力\/計$/], occurrence: 1 });
  assert.deepEqual([eyesight.national, eyesight.prefectures[0], eyesight.prefectures[1]], [50, null, 50]);
  const asthma = readSchoolHealthTable(workbook, { sheetTitle, columns: [/ぜん息$/] });
  assert.deepEqual([asthma.prefectures[0], asthma.prefectures[1]], [3.5, 0]);
  assert.throws(() => readSchoolHealthTable(workbook, { sheetTitle, columns: [/^裸眼視力/] }), /matched 2 columns/);
  sheet.getCell(8, 1).value = '岩手県';
  assert.throws(() => readSchoolHealthTable(workbook, { sheetTitle, columns: [/ぜん息$/] }), /row order/);
});

test('原本の一覧はスナップショットの版と 1 対 1 に決まる (47 県の財政・94 本の学力調査)', () => {
  assert.equal(resolveFiles('fsm').length, 47);
  assert.equal(new Set(resolveFiles('nier').map((f) => f.url)).size, 94);
  for (const group of Object.keys(FILES)) {
    for (const file of resolveFiles(group)) assert.match(file.sha256, /^[0-9a-f]{64}$/, `${group} ${file.name}`);
  }
  assert.equal(STATIONS.length, 47);
  assert.equal(new Set(STATIONS.map(([id]) => id)).size, 47);
});

test('手元の原本が入れ替わっていたら何も作らない', () => {
  const dir = tmp();
  const [file] = resolveFiles('idwr');
  fs.mkdirSync(path.join(dir, 'idwr'));
  fs.writeFileSync(path.join(dir, 'idwr', file.name), 'changed');
  assert.throws(() => assertSources(dir, ['idwr']), /SHA-256 mismatch/);
});

test('指標定義: 47 指標すべてに定義があり、年の範囲と取り込みの手順がそろう', () => {
  assert.equal(Object.keys(DATASETS).length, 47);
  for (const key of Object.keys(DATASETS)) {
    const config = loadMetricConfig(key);
    // 市区町村の値は e-Stat の別の表 (citySource) から取る指標にだけ付く。この台本が作るのは県の値だけ
    assert.deepEqual(config.entities, config.citySource ? ['prefecture', 'city'] : ['prefecture'], key);
    assert.equal(config.source.fetcherKey, 'manual', key);
    assert.match(config.source.config.provenance.restore, new RegExp(`ingest-source-files\\.mjs --metric ${key} `), key);
  }
});

test('行の検査: 年の欠け・県の欠けは落とす', () => {
  const config = { key: 'k', source: { kind: 'external' }, years: { from: 2025, to: 2025 } };
  const rows = PREFECTURES.map((p) => ({ areaName: p.prefName, yearCode: '2025', value: 1 }));
  assertRows(config, rows);
  assert.throws(() => assertRows(config, rows.slice(1)), /47 prefectures/);
  assertRows(config, rows.slice(1), 46);
  assert.throws(() => assertRows(config, rows.slice(2), 46), /at least 46/);
  assert.throws(() => assertRows({ ...config, years: { from: 2024, to: 2025 } }, rows), /years/);
});
