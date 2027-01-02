import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import ExcelJS from 'exceljs';
import iconv from 'iconv-lite';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { readXls } from '../../data/lib/read-xls.mjs';
import { assertMetric, buildRows, ingest } from '../ingest-estat-files.mjs';
import { crossColumn, panelValues, prefectureOf, prefectureTables, readSheets, yearSeriesTable } from '../lib/prefecture-file-table.mjs';
import { shortName } from '../lib/parse-source-tables.mjs';

const body = (value) => PREFECTURES.map((p, i) => [shortName(p.prefName), ...value(i)]);
const TOTAL = (47 * 46) / 2;
const sheet = [
  ['表1 事務所数'],
  [null, '総数', null, '郡部'],
  [null, '専任', '兼任', '専任'],
  ['全 国', TOTAL, TOTAL * 2, TOTAL * 3],
  ...body((i) => [i, i * 2, i * 3]),
];
const csv = (rows) => Buffer.from(rows.map((r) => r.map((v) => v ?? '').join(',')).join('\n'));
const ledger = (metric) => [{ statCode: '00000000', files: { f: {} }, metrics: [{ key: 'm', mode: 'new', dash: 'missing', national: 'sum', ...metric }] }];
const point = { year: 2016, file: 'f', sheet: 'csv', column: 3, header: '郡部/専任' };

test('県名のセルだけを県と読み、市や区部は県と読まない', () => {
  assert.equal(prefectureOf('01　北 海 道').prefCode, '01000');
  assert.equal(prefectureOf('京都府 1)').prefCode, '26000');
  assert.equal(prefectureOf('01_北海道').prefCode, '01000');
  for (const text of ['京都市', '東京都区部', '大阪湾', '全国']) assert.equal(prefectureOf(text), null);
});

test('結合した見出しを左から引き継いで列の見出しにし、全国の行を県と分けて読む', () => {
  const [table] = prefectureTables(sheet);
  assert.deepEqual(table.columns.map((c) => c.header), ['総数/専任', '総数/兼任', '郡部/専任']);
  assert.equal(table.columns[1].national, TOTAL * 2);
  assert.equal(table.columns[1].values.get('47000'), 92);
});

test('同じ県の並びが縦に繰り返す表は、並びごとに値を分ける', () => {
  const tables = prefectureTables([...sheet, ['女'], ...body((i) => [i + 100, 0, 0])]);
  assert.equal(tables.length, 2);
  assert.equal(tables[0].columns[0].values.get('01000'), 0);
  assert.equal(tables[1].columns[0].values.get('01000'), 100);
});

test('地方の行にも出る北海道・沖縄は、県の並びの中の行を読む', () => {
  const regions = [['北海道', 900], ['東北', 901], ['関東', 902], ['九州', 903], ['沖縄', 904]];
  const [table] = prefectureTables([['', '計'], ...regions, ...body((i) => [i + 1])]);
  assert.equal(table.columns[0].values.get('01000'), 1);
  assert.equal(table.columns[0].values.get('47000'), 47);
});

test('北海道と沖縄の名前だけが左の地方の列にある表でも、両県の値を読む', () => {
  const rows = body((i) => [i + 1]).map(([name, value]) => (['北海道', '沖縄'].includes(name) ? [name, null, value] : [name === '青森' ? '東北' : null, name, value]));
  const [table] = prefectureTables([[null, null, '面積'], ...rows]);
  assert.equal(table.prefectures, 47);
  assert.deepEqual([table.columns[0].values.get('01000'), table.columns[0].values.get('47000')], [1, 47]);
  assert.equal(table.columns[0].header, '面積');
});

test('県の列が左右に繰り返し、1 県が複数の行を使う表は、県ごとの計を読み、末尾の全国の合計を沖縄に入れない', () => {
  const rows = [['都道府県名', '公園名', '利用者数', '都道府県名', '公園名', '利用者数'],
    ['北海道', '大沼', 1, '鹿児島', '坊野間', 7], [null, '檜山', 2, '沖縄', '久米島', 5], [null, '計', 3, null, '計', 5], ['青森', '岩木', 4, '合　計', null, 19]];
  const { header, values } = panelValues(rows, { offset: 2, pick: 'last' });
  assert.equal(header, '利用者数');
  assert.deepEqual([...values], [['01000', 3], ['02000', 4], ['46000', 7], ['47000', 5]]);
});

test('県が横に並ぶ表は縦横を入れ替えて読む', () => {
  const [table] = prefectureTables([['項目', ...PREFECTURES.map((p) => p.prefName)], ['施設数', ...PREFECTURES.map((_, i) => i)]]);
  assert.equal(table.transposed, true);
  assert.equal(table.columns[0].values.get('47000'), 46);
});

test('英語つきの県名の下に産業の行が続く表は、行の名前がそろう位置だけを、行の名前つきの見出しで読む', () => {
  const rows = [['産業', null, '労働者数', '日数'], ...PREFECTURES.flatMap((p, i) => [
    [`${shortName(p.prefName)}　Pref`], ['TL', '調査産業計', i, 20], ['C', i === 5 ? '建設業' : '鉱業', 1, 2], ['E', '製造業', i * 2, 21]])];
  const tables = prefectureTables(rows);
  assert.deepEqual(tables.map((t) => [t.block, t.prefectures]), [[1, 47], [3, 47]]);
  assert.deepEqual(tables[1].columns.map((c) => c.header), ['E 製造業/労働者数', 'E 製造業/日数']);
  assert.equal(tables[1].columns[0].values.get('47000'), 92);
});

test('1 県 1 枚の累年統計から、県と年ごとの値を読む', () => {
  const table = yearSeriesTable([['累年統計'], ['群馬'], ['年次', '総数', null], [null, '件数', '面積'], ['平.9(1997)', 1345, 191.1], ['平.10(1998)', '…', 137.9], [null, '(注記)']]);
  assert.equal(table.prefecture, '10000');
  assert.deepEqual(table.columns.map((c) => c.header), ['総数/件数', '総数/面積']);
  assert.deepEqual([...table.columns[0].values], [['1997', 1345], ['1998', '...']]);
});

test('台帳の列から値を作り、単位の倍率を掛ける', async () => {
  const rows = (await buildRows(ledger({ scale: 0.001, points: [point] }), () => csv(sheet))).get('m');
  assert.equal(rows.length, 47);
  assert.deepEqual(rows.at(-1), { areaName: '沖縄県', yearCode: '2016', value: 0.138 });
});

test('品目ごとに一部の県の行が続く表から、台帳の品目の値だけを読む', async () => {
  const names = PREFECTURES.map((p) => shortName(p.prefName));
  const fruit = [['品目名', '都道府県名', '栽培面積'], ['ゆず', names[0], 3], [null, names[1], 4], ['ゆず', names[2], 5], [null, '計', 12], ['びわ', names[0], 9]];
  const read = async (group, national) => (await buildRows(ledger({ national, points: [{ year: 2020, file: 'f', sheet: 'csv', group, column: 2, header: '栽培面積' }] }), () => csv(fruit))).get('m');
  assert.deepEqual((await read('ゆず', 'sum')).map((r) => r.value), [3, 4, 5]);
  assert.deepEqual((await read('びわ', 'none')).map((r) => r.value), [9]);
  await assert.rejects(read('びわ', 'sum'), /national value missing/);
});

test('列の足し算と割り算ができ、0 で割る県と、zero が missing のときの 0 は値なしにする', async () => {
  const step = (op, column, header) => ({ op, file: 'f', sheet: 'csv', column, header });
  const read = async (metric) => (await buildRows(ledger(metric), () => csv(sheet))).get('m');
  const sum = await read({ points: [{ ...point, column: 1, header: '総数/専任', combine: [step('add', 2, '総数/兼任')] }] });
  assert.equal(sum.at(-1).value, 46 * 3);
  const ratio = await read({ points: [{ ...point, column: 1, header: '総数/専任', combine: [step('divide', 3, '郡部/専任')] }] });
  assert.equal(ratio.length, 46);
  assert.equal(ratio.at(-1).value, 0.333333333333);
  assert.equal((await read({ zero: 'missing', points: [point] })).length, 46);
});

test('1 県 1 枚の表の組から、地域コードと行の名前が合う行だけを読む', async () => {
  const files = Object.fromEntries(PREFECTURES.slice(0, 5).map((p, i) => [p.prefCode, `f${i}`]));
  const sheetOf = (id) => { const code = PREFECTURES[Number(id.slice(1))].prefCode; return csv([['地域', '符号', '産業', '事業所数'], ['01100', '01', '農業', 99], [code, '01', '農業', Number(id.slice(1)) + 1], [code, '011', '農業', 50], [code, '02', '林業', '-']]); };
  const read = async (label, header = '事業所数') => (await buildRows(ledger({ national: 'none', points: [{ year: 1999, set: 's', label, column: 3, header }] })
    .map((l) => ({ ...l, files: undefined, prefectureSets: { s: { files, areaColumn: 0, labelColumns: [1, 2] } } })), sheetOf)).get('m');
  assert.deepEqual((await read('01/農業')).map((r) => [r.areaName, r.yearCode, r.value]), PREFECTURES.slice(0, 5).map((p, i) => [p.prefName, '1999', i + 1]));
  await assert.rejects(read('03/漁業'), /row 03\/漁業 missing/);
  await assert.rejects(read('01/農業', '従業者数'), /header changed/);
});

test('県が複数の行に分かれる表は足し、1 行だけのはずの表で県が 2 回出たら止まる', async () => {
  const rows = [['都道府県', '医療圏', '件数'], ['北海道', '道央', 10], ['北海道', '道北', 5], ['青森', '青森', 7], ['30年1期', null, 99], ['計', null, 22]];
  const read = async (mode) => (await buildRows(ledger({ points: [{ year: 2019, file: 'f', gather: { sheets: ['csv'], prefectureColumn: 0, rows: mode }, column: 2, header: '件数' }] }), () => csv(rows))).get('m');
  assert.deepEqual((await read('sum')).map((r) => r.value), [15, 7]);
  await assert.rejects(read('one'), /column 2 missing/);
});

test('見出しが変わった・県の合計が全国と合わないファイルは止まる', async () => {
  await assert.rejects(buildRows(ledger({ points: [{ ...point, header: '市部/専任' }] }), () => csv(sheet)), /header changed/);
  const broken = sheet.map((row, r) => (r === 10 ? [row[0], 0, 0, 999] : row));
  await assert.rejects(buildRows(ledger({ points: [point] }), () => csv(broken)), /national is/);
});

test('「-」は台帳が zero と書いたときだけ 0 にし、「…」「x」は値なしのまま', async () => {
  const marks = [['', '計'], ...body((i) => [['-', '…', 'x'][i] ?? i])];
  const read = async (dash) => (await buildRows(ledger({ dash, national: 'none', points: [{ year: 2000, file: 'f', sheet: 'csv', column: 1, header: '計' }] }), () => csv(marks))).get('m').length;
  assert.equal(await read('missing'), 44);
  assert.equal(await read('zero'), 45);
});

test('年を足す指標は、公開中の年を変えずに、足す年だけを並べる', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'estat-files-'));
  const bytes = csv(sheet);
  fs.writeFileSync(path.join(dir, 'f'), bytes);
  const { createHash } = await import('node:crypto');
  const ledgers = ledger({ mode: 'add-years', points: [point] });
  ledgers[0].files.f.sha256 = createHash('sha256').update(bytes).digest('hex');
  const config = { key: 'm', unit: '人', yearFormat: 'calendar', entities: ['prefecture'], years: { from: 2018, to: 2018 }, source: { kind: 'external', fetcherKey: 'manual' },
    supplementalSources: [{ years: [2016], source: { kind: 'retained-published', ingest: 'estat-files' }, reason: 'x' }] };
  const published = async () => PREFECTURES.map((p) => ({ areaName: p.prefName, yearCode: '2018', value: 7 }));
  const report = await ingest({ ledgers, srcDir: dir, stageDir: path.join(dir, 'out'), loadConfig: () => config, published });
  const rows = JSON.parse(fs.readFileSync(report.files[0].path, 'utf8')).rows;
  assert.deepEqual([...new Set(rows.map((r) => r.yearCode))], ['2016', '2018']);
  assert.ok(rows.filter((r) => r.yearCode === '2018').every((r) => r.value === 7));
  assert.throws(() => assertMetric(ledgers[0].metrics[0], { ...config, supplementalSources: [] }, [{ areaName: '北海道', yearCode: '2016', value: 1 }]), /supplementalSources years/);
});

test('同じ指標が 2 つの台帳にあるとき、両方の年を合わせて 1 回だけ書く', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'estat-files-'));
  const bytes = csv(sheet);
  fs.writeFileSync(path.join(dir, 'f'), bytes);
  const { createHash } = await import('node:crypto');
  const ledgers = [...ledger({ mode: 'add-years', points: [{ ...point, year: 2015 }] }), ...ledger({ mode: 'add-years', points: [point] })];
  for (const l of ledgers) l.files.f.sha256 = createHash('sha256').update(bytes).digest('hex');
  const config = { key: 'm', unit: '人', yearFormat: 'calendar', entities: ['prefecture'], years: { from: 2018, to: 2018 }, source: { kind: 'external', fetcherKey: 'manual' },
    supplementalSources: [{ years: [2015, 2016], source: { kind: 'retained-published', ingest: 'estat-files' }, reason: 'x' }] };
  const published = async () => PREFECTURES.map((p) => ({ areaName: p.prefName, yearCode: '2018', value: 7 }));
  const report = await ingest({ ledgers, srcDir: dir, stageDir: path.join(dir, 'out'), loadConfig: () => config, published });
  assert.equal(report.metrics, 1);
  assert.equal(report.files.length, 1);
  const rows = JSON.parse(fs.readFileSync(report.files[0].path, 'utf8')).rows;
  assert.deepEqual([...new Set(rows.map((r) => r.yearCode))].sort(), ['2015', '2016', '2018']);
});

test('数式の結果が 0 のセルを、値なしにしない', async () => {
  const workbook = new ExcelJS.Workbook();
  const ws = workbook.addWorksheet('S');
  ws.addRow(['', '計']);
  PREFECTURES.forEach((p, i) => ws.addRow([p.prefName, { formula: 'A1*0', result: i % 2 }]));
  const [{ rows }] = await readSheets(Buffer.from(await workbook.xlsx.writeBuffer()));
  assert.equal(prefectureTables(rows)[0].columns[0].values.get('01000'), 0);
});

/** BIFF5 の Book ストリームを 1 つ持つ最小の複合ファイル */
function biff5File(cells) {
  const record = (id, data) => { const head = Buffer.alloc(4); head.writeUInt16LE(id, 0); head.writeUInt16LE(data.length, 2); return Buffer.concat([head, data]); };
  const u16 = (...list) => { const b = Buffer.alloc(list.length * 2); list.forEach((v, i) => b.writeUInt16LE(v, i * 2)); return b; };
  const bof = (type) => record(0x0809, u16(0x0500, type, 0, 0));
  const name = iconv.encode('表１', 'shift_jis');
  const globals = (offset) => { const o = Buffer.alloc(4); o.writeUInt32LE(offset); return Buffer.concat([bof(5), record(0x0085, Buffer.concat([o, u16(0), Buffer.from([name.length]), name])), record(0x000a, Buffer.alloc(0))]); };
  const body5 = cells.map(([id, r, c, text]) => { const t = iconv.encode(text, 'shift_jis'); return record(id, Buffer.concat([u16(r, c, 0, t.length), t])); });
  const book = Buffer.concat([globals(globals(0).length), bof(0x10), ...body5, record(0x000a, Buffer.alloc(0))]);
  const stream = Buffer.concat([book, Buffer.alloc(4096 - book.length)]);
  const header = Buffer.alloc(512, 0);
  Buffer.from('d0cf11e0a1b11ae1', 'hex').copy(header);
  header.writeUInt16LE(9, 30); header.writeUInt16LE(6, 32); header.writeUInt32LE(1, 44); header.writeUInt32LE(1, 48); header.writeUInt32LE(4096, 56);
  header.writeUInt32LE(0xfffffffe, 60); header.writeUInt32LE(0xfffffffe, 68); header.fill(0xff, 76); header.writeUInt32LE(0, 76);
  const fat = Buffer.alloc(512, 0xff);
  [0xfffffffd, 0xfffffffe, 3, 4, 5, 6, 7, 8, 9, 0xfffffffe].forEach((v, i) => fat.writeUInt32LE(v >>> 0, i * 4));
  const entry = (label, type, start, size) => { const b = Buffer.alloc(128); b.write(label, 0, 'utf16le'); b.writeUInt16LE((label.length + 1) * 2, 64); b[66] = type; b.writeUInt32LE(start >>> 0, 116); b.writeUInt32LE(size, 120); return b; };
  return Buffer.concat([header, fat, entry('Root Entry', 5, 0xfffffffe, 0), entry('Book', 2, 2, 4096), Buffer.alloc(256), stream]);
}

test('Excel 95 以前の xls の Shift_JIS の文字と、装飾付きの文字を読む', () => {
  const [found] = readXls(biff5File([[0x0204, 0, 0, '全　国'], [0x00d6, 1, 0, '東　京　都']]));
  assert.equal(found.name, '表１');
  assert.deepEqual([found.rows.get(0).get(0), found.rows.get(1).get(0)], ['全　国', '東　京　都']);
});

test('業種が行、県が列の表は、行の名前と項目の見出しで県ごとの値を読む', () => {
  const names = ['全 国', ...PREFECTURES.map((p) => shortName(p.prefName))];
  const head = ['業種', ...names.flatMap((n) => (n === '神奈川' ? ['神　奈', '　川'] : [n, '']))];
  const items = ['', ...names.flatMap(() => ['労働者数', '事業場数'])];
  const line = (name, base) => [name, ...names.flatMap((_, i) => [i === 0 ? 47 * base : base, 1])];
  const rows = [head, items, line('林業', 3), line('製造業', 5)];
  const found = crossColumn(rows, { row: '製造業', item: '労働者数' });
  assert.equal(found.national, 235);
  assert.equal(found.values.size, 47);
  assert.equal(found.values.get('14000'), 5, '2 列に分かれた県の名前');
  assert.equal(crossColumn(rows, { row: '鉱業', item: '労働者数' }), null);
  assert.equal(crossColumn([...rows, line('林業', 1)], { row: '林業', item: '労働者数' }), null, '同じ名前の行が 2 つあれば読まない');
});
