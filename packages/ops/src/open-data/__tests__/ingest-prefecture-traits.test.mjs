import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';
import { GROUPS, METRIC_KEYS, ingest } from '../ingest-prefecture-traits.mjs';
import { loadMetricConfig } from '../ingest-source-files.mjs';
import {
  columnWithTotal, parseActiveVolcanoes, parseBeaches, parseGiProducts, parseHighestPoints, parseIslandCounts, parseLiquorLicenses,
  parseMeisui, parseMountainSummits, parseRiverLengths, parseTanada, parseWineryCounts, readPrefectureNumberRows,
} from '../lib/parse-prefecture-traits.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../..');
const spaced = (name) => (name === '北海道' || name === '千葉県' ? name : name.replace(/[都府県]$/, '').split('').join('   '));
/** 原典と同じ形 (県名に空白・3 桁区切り・末尾に合計) の表 */
const table = ({ skip, total } = {}) => {
  const rows = PREFECTURES.filter((p) => p.prefName !== skip).map((p, i) => `${spaced(p.prefName)}   1,${String(i).padStart(3, '0')}   －`);
  return ['  ①総遺跡数', '  総数   現存', ...rows, `合   計   ${total ?? 47 * 1000 + (46 * 47) / 2}   5`].join('\n');
};

test('県名の空白と接尾辞の有無をならして 47 県の行を読み、合計と照らす', () => {
  const { values, total } = columnWithTotal(readPrefectureNumberRows(table()), 0, '総遺跡数');
  assert.equal(Object.keys(values).length, 47);
  assert.equal(values['01000'], 1000);
  assert.equal(values['47000'], 1046);
  assert.equal(total, 48081);
});

test('県が欠ける・合計が合わない・値が「－」の列は落とす', () => {
  assert.throws(() => readPrefectureNumberRows(table({ skip: '沖縄県' })), /県の行が 46/);
  assert.throws(() => columnWithTotal(readPrefectureNumberRows(table({ total: '48,082' })), 0, '総遺跡数'), /公表の合計 48082 と違う/);
  assert.throws(() => columnWithTotal(readPrefectureNumberRows(table()), 1, '現存'), /値がない/);
});

/** 111 火山の表。places に無い番号は茨城県 */
const volcanoes = (places) => Array.from({ length: 111 }, (_, i) => `${i + 1}   火山${i}   Name   ${places[i] ?? '茨城県'}`).join('\n');

test('県境の火山は両方の県に、北方領土の火山は北海道に数え、県の和と火山の数を分ける', () => {
  const { values, total } = parseActiveVolcanoes(volcanoes(['山梨県・静岡県', '北方領土', '北海道', '東京都']));
  assert.deepEqual([values['19000'], values['22000'], values['01000'], values['13000'], values['08000']], [1, 1, 2, 1, 107]);
  assert.equal(values['47000'], 0);
  assert.equal(total, 111);
  assert.throws(() => parseActiveVolcanoes(volcanoes([]).split('\n').slice(1).join('\n')), /活火山が 110/);
  assert.throws(() => parseActiveVolcanoes(volcanoes(['所在不明'])), /所在地がない/);
});

test('山頂は 1 行 1 つで、空白で並ぶ県のすべてに数える', () => {
  // 県名だけが和字なので、ASCII とこの 3 つの県名を Shift_JIS のバイト列で組む
  const sjis = { 都道府県: '937393b9957b8ca7', 山梨県: '8e52979c8ca7', 静岡県: '90c389aa8ca7' };
  const bytes = (...parts) => Buffer.concat(parts.map((part) => (sjis[part] ? Buffer.from(sjis[part], 'hex') : Buffer.from(part))));
  const header = ['No,x,name,', '都道府県', '\r\n'];
  const { values, total } = parseMountainSummits(bytes(...header, '1,a,Fuji,', '山梨県', ' ', '静岡県', '\r\n', '2,b,Aino,', '山梨県', '\r\n'), 2);
  assert.deepEqual([values['19000'], values['22000'], values['01000'], total], [2, 1, 0, 2]);
  assert.throws(() => parseMountainSummits(bytes(...header, '1,a,Fuji,', '山梨県', '\r\n'), 2), /山頂が 1/);
  assert.throws(() => parseMountainSummits(bytes(...header, '2,a,Fuji,', '山梨県', '\r\n'), 1), /連番/);
});

test('最高地点は行の末尾の標高を読み、県が欠ければ落とす', () => {
  const rows = PREFECTURES.map((p, i) => `${p.prefName}   山${i}   ${i === 0 ? '2,291' : 400 + i}`);
  assert.equal(parseHighestPoints(rows.join('\n')).values['01000'], 2291);
  assert.throws(() => parseHighestPoints(rows.slice(1).join('\n')), /県の行が 46/);
});

test('島の数は、またがる島の重複と本州・四国・九州を除いて全国の数と照らす', async () => {
  const build = async (national) => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('y');
    sheet.getCell('A1').value = '1-2 都道府県別島の数';
    sheet.getCell('D9').value = national;
    PREFECTURES.forEach((p, i) => {
      const [no, name, islands, both, row] = i < 24 ? ['A', 'B', 'D', 'E', 10 + i] : ['F', 'G', 'I', 'J', i - 15];
      sheet.getCell(`${no}${row}`).value = i + 1;
      sheet.getCell(`${name}${row}`).value = p.prefName;
      sheet.getCell(`${islands}${row}`).value = i === 0 ? '-' : 10;
      sheet.getCell(`${both}${row}`).value = i === 1 || i === 2 ? 1 : '-';
    });
    return Buffer.from(await workbook.xlsx.writeBuffer());
  };
  // 県の和 460 − 重複 1 + 3
  const { values, total } = await parseIslandCounts(await build(462));
  assert.deepEqual([values['01000'], values['47000'], total], [0, 10, 462]);
  await assert.rejects(parseIslandCounts(await build(463)), /全国の数にならない/);
});

test('原本の SHA-256 が違えば何も書かずに止まる', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'traits-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const [group] = Object.values(GROUPS);
  for (const name of Object.keys(group.files)) fs.writeFileSync(path.join(dir, name), 'changed');
  const out = path.join(dir, 'report.json');
  await assert.rejects(ingest({ metrics: [group.metrics[0]], srcDir: dir, out }), /SHA-256 が違う/);
  assert.equal(fs.existsSync(out), false);
});

test('取り込む指標はすべて定義があり、年と出典の URL が取り込みの設定と合う', () => {
  for (const group of Object.values(GROUPS)) {
    for (const key of group.metrics) {
      const config = loadMetricConfig(key, ROOT);
      assert.equal(config.years.to, Number(group.year), key);
      assert.ok(Object.values(group.files).some((file) => file.url === config.source.config.provenance.url), `${key}: url`);
    }
  }
  assert.equal(new Set(METRIC_KEYS).size, METRIC_KEYS.length);
});

test('workflow から呼べて、PDF の読み取りも入る', () => {
  const text = fs.readFileSync(path.join(ROOT, '.github/workflows/external-metric-ingest.yml'), 'utf8');
  assert.match(text, /- prefecture-traits/);
  assert.match(text, /prefecture-traits\) script=packages\/ops\/src\/open-data\/ingest-prefecture-traits\.mjs/);
  assert.match(text, /if: .*inputs\.ingest == 'prefecture-traits'/);
});

const full = PREFECTURES.map((p) => p.prefName);

test('製造免許場数は「-」を 0 とし、指定した列だけを全国計と照らす', () => {
  const rows = PREFECTURES.map((p, i) => `  ${spaced(p.prefName)}   Pref    ${i === 0 ? '1,002' : 2}    -    3`);
  const text = (total) => ['(5) 都道府県別の免許場数', ...rows, '     計    Total    5    -    6', `   全 国 計 Grand Total    ${total}    -    141`].join('\n');
  const result = parseLiquorLicenses(text('1,094'), { sake: 0, other: 1 });
  assert.equal(result.sake.values['01000'], 1002);
  assert.equal(result.other.values['01000'], 0);
  assert.throws(() => parseLiquorLicenses(text('1,095'), { sake: 0 }), /公表の合計/);
});

test('ワイナリーの数は 1 行に並ぶ 2 県を読み、「-」を 0 とする', () => {
  const cells = full.map((name, i) => `${i + 1}   ${spaced(name).replace('県', '')}   ${i === 46 ? '-' : 2}`);
  const lines = Array.from({ length: 24 }, (_, i) => `  ${cells[i]}   ${cells[i + 24] ?? '全    国       計        92'}`);
  const text = `表 38   都道府県別のワイナリー数\n${lines.join('\n')}`;
  assert.equal(parseWineryCounts(text).values['47000'], 0);
  assert.throws(() => parseWineryCounts(text.replace(/92$/, '93')), /全国計と違う/);
});

test('GI は国全体の産品と海外の産品を県に数えず、件数が違えば落とす', () => {
  const html = '<a>都道府県別</a><a>登録番号順</a><h2>日本国</h2><td>第9号</td><h2>北海道</h2><td>第1号</td><td>第2号</td><h2>沖縄県</h2><td>第3号</td><h2>海外産品</h2><td>第4号</td><h2>第1号 - 第25号</h2><td>第1号</td>';
  const { values, total } = parseGiProducts(html, 4);
  assert.deepEqual([values['01000'], values['47000'], values['13000'], total], [2, 1, 0, 4]);
  assert.throws(() => parseGiProducts(html, 5), /産品が 4/);
  assert.throws(() => parseGiProducts(html.replace('第3号', '第2号'), 4), /2 つの県/);
});

test('名水百選は昭和と平成がそれぞれ 100 か所のときだけ通す', () => {
  const showa = (n) => Array.from({ length: n }, (_, i) => `<td>${full[i % 47]}／某市　水${i}</td>`).join('');
  const heisei = Array.from({ length: 100 }, (_, i) => `${full[i % 47]}   某市   水${i}`).join('\n');
  assert.equal(parseMeisui(showa(100), `都道府県   市町村名\n${heisei}`).values['01000'], 6);
  assert.throws(() => parseMeisui(showa(99), heisei), /昭和の名水が 99/);
});

test('棚田は 2 段組の番号がすべてそろい、部首用の文字の県名も読む', () => {
  const text = '認定棚⽥⼀覧（計4）\n1  北海道某市  甲の棚⽥      3 ⻑野県⻑野市  丙の棚⽥\n2  ⻘森県某市  乙の棚⽥     4 ⻑崎県某市  丁の棚⽥';
  const { values } = parseTanada(text, 4);
  assert.deepEqual([values['01000'], values['02000'], values['20000'], values['42000']], [1, 1, 1, 1]);
  assert.throws(() => parseTanada(text.replace('2  ⻘', '5  ⻘'), 4), /番号がそろわない/);
});

test('水浴場は 2 行に割れた県名をつなげて数え、余りがあれば落とす', () => {
  const page = '第２表\n名    号   \n\n北海\n     1     石狩市\n道\n\n神奈\n     2     鎌倉市\n川県\n北海\n     3     小樽市\n道';
  const { values } = parseBeaches([page], 3);
  assert.deepEqual([values['01000'], values['14000']], [2, 1]);
  assert.throws(() => parseBeaches([`${page}\n沖縄`], 3), /余り/);
});

test('川の長さは 2 段組の合計の列を読み、丸めを超えるずれを落とす', () => {
  const cell = (name) => `${spaced(name).replace(/   /g, ' ').replace('県', '')}   1.0   2.0   3.0   4.0   5.0   12.0`;
  const lines = Array.from({ length: 24 }, (_, i) => ` ${cell(full[i])}   ${full[i + 24] ? cell(full[i + 24]) : '合 計   47.0   94.0   141.0   188.0   235.0   564.1'}`);
  const text = `4-1-3 都道府県別河川延長\n${lines.join('\n')}`;
  assert.equal(parseRiverLengths(text).values['47000'], 12);
  assert.throws(() => parseRiverLengths(text.replace('564.1', '570.0')), /県の和/);
});
