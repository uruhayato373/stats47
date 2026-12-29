/**
 * 「都道府県の特徴」の指標 (古墳・山・島・酒蔵など) の原典の表を読む純粋関数。
 * 入力は pdftotext -layout の 1 ページ分の文字列など。返り値は県コード → 値。
 * 公表された全国計との一致を必ず確かめ、合わなければ落とす。
 */
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { PREFECTURES, to5DigitPrefCode } from '../../../../area/mirror/prefectures.cjs';

const shortName = (name) => (name === '北海道' ? name : name.replace(/[都府県]$/, ''));
/** 「青 森」「兵 庫」「北海道」「千葉県」などの表記から県コードを引く */
const CODE_BY_NAME = new Map(PREFECTURES.flatMap((p) => [[p.prefName, p.prefCode], [shortName(p.prefName), p.prefCode]]));

const NUMBER_CELL = /^(?:[\d,]+|[－-])$/;
/** 原典の「－」は値の記載なし。数えられなかった場合もあるので 0 と区別して null にする */
const toNumber = (cell) => (/^[－-]$/.test(cell) ? null : Number(cell.replaceAll(',', '')));

/** 「県名 数 数 数…」の行だけを取り出す。県名の中の空白は詰める。合計行は total に入れる。 */
export function readPrefectureNumberRows(text, { totalLabel = '合計' } = {}) {
  const rows = new Map();
  let total;
  for (const line of text.split('\n')) {
    const cells = line.trim().split(/\s+/);
    const first = cells.findIndex((c) => NUMBER_CELL.test(c));
    if (first < 1 || !cells.slice(first).every((c) => NUMBER_CELL.test(c))) continue;
    const label = cells.slice(0, first).join('');
    const values = cells.slice(first).map(toNumber);
    if (label === totalLabel) {
      assert.equal(total, undefined, `${totalLabel}: 行が 2 つある`);
      total = values;
      continue;
    }
    const code = CODE_BY_NAME.get(label);
    if (!code) continue;
    assert.ok(!rows.has(code), `${label}: 行が 2 つある`);
    rows.set(code, values);
  }
  assert.equal(rows.size, PREFECTURES.length, `県の行が ${rows.size}`);
  assert.ok(total, `${totalLabel}の行がない`);
  return { rows, total };
}

/** 指定した列の県別の値。県の和が公表の合計と一致しなければ落とす。 */
export function columnWithTotal({ rows, total }, index, label) {
  const values = Object.fromEntries([...rows].map(([code, cells]) => {
    assert.ok(Number.isInteger(cells[index]), `${label} ${code}: 値がない`);
    return [code, cells[index]];
  }));
  const sum = Object.values(values).reduce((n, v) => n + v, 0);
  assert.equal(sum, total[index], `${label}: 県の和 ${sum} が公表の合計 ${total[index]} と違う`);
  return { values, total: sum };
}

/**
 * 文化庁「周知の埋蔵文化財包蔵地数」(令和3年度)。列は、総遺跡数が 1 ページ目の先頭、
 * 貝塚が 2 ページ目の先頭、城館跡が 2 ページ目の 14 列目 (貝塚 10 列・都城官衙跡 3 列の次)、
 * 古墳・横穴が 3 ページ目の 19 列目 (社寺跡 7 列・生産遺跡 11 列の次)。どれも「総数 = 現存 + 消滅 + 不明」の総数。
 */
export function parseBuriedCulturalProperty(pages) {
  assert.match(pages[0], /令和３年度[\s\S]*周知の埋蔵文化財包蔵地数[\s\S]*①総遺跡数/);
  assert.match(pages[1], /③貝塚[\s\S]*④都城・官衙跡[\s\S]*⑤城館跡/);
  assert.match(pages[2], /⑥社寺跡[\s\S]*⑦生産遺跡[\s\S]*⑧古墳・横穴/);
  const [first, second, third] = pages.map((page) => readPrefectureNumberRows(page));
  return {
    'archaeological-site-count': columnWithTotal(first, 0, '総遺跡数'),
    'shell-mound-count': columnWithTotal(second, 0, '貝塚'),
    'castle-ruin-count': columnWithTotal(second, 13, '城館跡'),
    'kofun-count': columnWithTotal(third, 18, '古墳・横穴'),
  };
}

const BY_NAME = Object.fromEntries(PREFECTURES.map((p) => [p.prefName, p.prefCode]));
const emptyCounts = () => Object.fromEntries(PREFECTURES.map((p) => [p.prefCode, 0]));
const sumOf = (values) => Object.values(values).reduce((n, v) => n + v, 0);

/**
 * 気象庁「活火山リスト」(111 火山)。所在地の列の県ごとに数え、県境の火山は関係する県すべてに数える。
 * 北方領土の 11 火山は、面積や島の数の統計と同じく北海道に数える。total は火山の数 (県の和とは違う)。
 */
export function parseActiveVolcanoes(text) {
  const values = emptyCounts();
  const seen = new Set();
  for (const line of text.split('\n')) {
    const no = /^\s*(\d{1,3})\s+\S/.exec(line)?.[1];
    if (!no) continue;
    const places = line.match(/北方領土|北海道|東京都|(?:京都|大阪)府|[一-龥]{2,3}県/g) ?? [];
    assert.ok(places.length > 0, `火山 ${no}: 所在地がない`);
    assert.ok(!seen.has(no), `火山 ${no}: 行が 2 つある`);
    seen.add(no);
    for (const code of new Set(places.map((p) => BY_NAME[p === '北方領土' ? '北海道' : p]))) {
      assert.ok(code, `火山 ${no}: 県名が読めない (${places})`);
      values[code] += 1;
    }
  }
  assert.equal(seen.size, 111, `活火山が ${seen.size}`);
  return { values, total: seen.size };
}

/** 国土地理院「日本の主な山岳標高」の CSV (cp932)。1 行が 1 つの山頂。県境の山頂は記載の県すべてに数える。 */
export function parseMountainSummits(bytes, expected) {
  const lines = new TextDecoder('shift_jis').decode(bytes).split(/\r?\n/).filter(Boolean).map((l) => l.split(','));
  const column = lines[0].indexOf('都道府県');
  assert.ok(column > 0, '都道府県の列がない');
  const values = emptyCounts();
  for (const [i, cells] of lines.slice(1).entries()) {
    assert.equal(cells.length, lines[0].length, `${cells[0]}: 列の数`);
    assert.equal(Number(cells[0]), i + 1, `連番が続いていない: ${cells[0]}`);
    const names = new Set(cells[column].split(/[\s　]+/).filter(Boolean));
    assert.ok(names.size > 0, `${cells[2]}: 県がない`);
    for (const name of names) {
      assert.ok(BY_NAME[name], `${cells[2]}: 県名が読めない (${name})`);
      values[BY_NAME[name]] += 1;
    }
  }
  assert.equal(lines.length - 1, expected, `山頂が ${lines.length - 1}`);
  return { values, total: lines.length - 1 };
}

/** 国土地理院「都道府県の最高地点」。各県の行の末尾の標高 (m)。合計に意味が無いので total は持たない。 */
export function parseHighestPoints(text) {
  const values = {};
  for (const line of text.split('\n')) {
    const m = /^(\S+?[都道府県])\s+\S.*?\s([\d,]+)\s*$/.exec(line.trim());
    if (!m || !BY_NAME[m[1]]) continue;
    assert.ok(!(BY_NAME[m[1]] in values), `${m[1]}: 行が 2 つある`);
    values[BY_NAME[m[1]]] = Number(m[2].replaceAll(',', ''));
  }
  assert.equal(Object.keys(values).length, PREFECTURES.length, `県の行が ${Object.keys(values).length}`);
  return { values };
}

/**
 * 日本統計年鑑 1-2「都道府県別島の数」。D・I 列が島の数、E・J 列が 2 府県にまたがる島の数で、「-」は島なし。
 * 全国 = 県の和 − またがる島の重複 (E・J 列の和の半分) + 本州・四国・九州の 3。
 */
export async function parseIslandCounts(bytes) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(bytes);
  const sheet = workbook.worksheets[0];
  const text = (address) => {
    const value = sheet.getCell(address).value;
    return String(value?.richText ? value.richText.map((r) => r.text).join('') : (value ?? '')).trim();
  };
  const count = (address) => {
    const value = text(address);
    assert.match(value, /^(?:\d+|-)$/, `${address}: 数でない (${value})`);
    return value === '-' ? 0 : Number(value);
  };
  assert.match(text('A1'), /都道府県別島の数/);
  const values = {};
  let shared = 0;
  for (let row = 9; row <= 33; row += 1) {
    for (const [no, name, islands, both] of [['A', 'B', 'D', 'E'], ['F', 'G', 'I', 'J']]) {
      // 県名のセルはふりがなが付くことがある (「東京都トウキョウト」) ので、番号で引いて名前の先頭を照らす
      const prefecture = PREFECTURES.find((p) => p.prefCode === to5DigitPrefCode(text(`${no}${row}`)));
      if (!prefecture) continue;
      assert.ok(text(`${name}${row}`).startsWith(prefecture.prefName), `${name}${row}: 番号と県が合わない`);
      const code = prefecture.prefCode;
      values[code] = count(`${islands}${row}`);
      shared += count(`${both}${row}`);
    }
  }
  assert.equal(Object.keys(values).length, PREFECTURES.length, `県の行が ${Object.keys(values).length}`);
  const total = count('D9');
  assert.equal(sumOf(values) - shared / 2 + 3, total, '県の和とまたがる島の数から全国の数にならない');
  return { values, total };
}

const FULL_NAMES = PREFECTURES.map((p) => p.prefName).join('|');

/**
 * 国税庁統計年報 8-5 (5)「都道府県別の免許場数」。県名と英語名の後の数の並びのうち index 列。「-」は 0。
 * 列は 清酒・合成清酒・連続式蒸留焼酎・単式蒸留焼酎・みりん・ビール・果実酒・甘味果実酒・ウイスキーの順。
 */
export function parseLiquorLicenses(text, columns) {
  assert.match(text, /都道府県別の免許場数/);
  const rows = new Map();
  let total;
  for (const line of text.split('\n')) {
    const m = /^(.*?)\s([A-Z][A-Za-z ]+?)\s{2,}([\d,-]+(?:\s+[\d,-]+)*)\s*$/.exec(line);
    if (!m) continue;
    const cells = m[3].split(/\s+/).map((c) => (c === '-' ? 0 : Number(c.replaceAll(',', ''))));
    if (m[2] === 'Grand Total') { total = cells; continue; }
    const label = m[1].replace(/\s+/g, '');
    const code = [...CODE_BY_NAME].find(([name]) => label.endsWith(name))?.[1];
    if (!code) continue;
    assert.ok(!rows.has(code), `${label}: 行が 2 つある`);
    rows.set(code, cells);
  }
  assert.equal(rows.size, PREFECTURES.length, `県の行が ${rows.size}`);
  assert.ok(total, '全国計の行がない');
  return Object.fromEntries(Object.entries(columns).map(([key, index]) => [key, columnWithTotal({ rows, total }, index, key)]));
}

/** 国税庁「酒類製造業及び酒類卸売業の概況」表 38。1 行に 2 県が「順位 県名 数」で並ぶ。「-」は 0。 */
export function parseWineryCounts(text) {
  assert.match(text, /都道府県別のワイナリー数/);
  const values = {};
  let total;
  for (const m of text.matchAll(/((?:[一-龥]\s*){2,4}?)\s+(\d[\d,]*|-)(?=\s|$)/g)) {
    const label = m[1].replace(/\s+/g, '');
    const count = m[2] === '-' ? 0 : Number(m[2].replaceAll(',', ''));
    if (label === '全国計') { total = count; continue; }
    const code = CODE_BY_NAME.get(label);
    if (!code) continue;
    assert.ok(!(code in values), `${label}: 2 つある`);
    values[code] = count;
  }
  assert.equal(Object.keys(values).length, PREFECTURES.length, `県が ${Object.keys(values).length}`);
  assert.equal(sumOf(values), total, '県の和が全国計と違う');
  return { values, total };
}

/** 農林水産省「登録産品一覧」の「都道府県別」の節。産品は 1 つの県の下に 1 回だけ載る。「日本国」は県に数えない。 */
export function parseGiProducts(html, expected) {
  const text = html.replace(/<[^>]+>/g, '|');
  const start = text.indexOf('都道府県別|');
  assert.ok(start > 0, '都道府県別の節がない');
  const parts = text.slice(start).split(new RegExp(`\\|\\s*(${FULL_NAMES}|日本国|海外産品)\\s*\\|`));
  const values = emptyCounts();
  const seen = new Set();
  for (let i = 1; i < parts.length; i += 2) {
    if (parts[i] === '海外産品') break;
    for (const [, number] of parts[i + 1].matchAll(/第(\d+)号/g)) {
      assert.ok(!seen.has(number), `第${number}号が 2 つの県にある`);
      seen.add(number);
      if (parts[i] !== '日本国') values[BY_NAME[parts[i]]] += 1;
    }
  }
  assert.equal(seen.size, expected, `産品が ${seen.size}`);
  return { values, total: seen.size };
}

/** 環境省の名水百選 (昭和) の一覧ページと、平成の名水百選の一覧表。どちらも 100 か所。 */
export function parseMeisui(showaHtml, heiseiText) {
  const values = emptyCounts();
  const showa = [...showaHtml.replace(/<[^>]+>/g, '|').matchAll(new RegExp(`\\|\\s*(${FULL_NAMES})／[^|]+`, 'g'))];
  const heisei = [...heiseiText.matchAll(new RegExp(`^\\s*(${FULL_NAMES})\\s`, 'gm'))];
  assert.equal(showa.length, 100, `昭和の名水が ${showa.length}`);
  assert.equal(heisei.length, 100, `平成の名水が ${heisei.length}`);
  for (const [, name] of [...showa, ...heisei]) values[BY_NAME[name]] += 1;
  return { values, total: 200 };
}

/** 農林水産省「つなぐ棚田遺産」の認定棚田一覧。番号と所在地が 2 段で並ぶ。番号が 1 から全部そろうことを確かめる。 */
export function parseTanada(text, expected) {
  // PDF の「長」「青」は部首用の文字で、NFKC でも直らない
  const plain = text.normalize('NFKC').replaceAll('⻑', '長').replaceAll('⻘', '青');
  const values = emptyCounts();
  const numbers = [];
  for (const [, number, name] of plain.matchAll(new RegExp(`(?:^|\\s)(\\d{1,3})\\s+(${FULL_NAMES})`, 'g'))) {
    numbers.push(Number(number));
    values[BY_NAME[name]] += 1;
  }
  assert.deepEqual(numbers.sort((a, b) => a - b), Array.from({ length: expected }, (_, i) => i + 1), '番号がそろわない');
  return { values, total: expected };
}

/**
 * 環境省「水浴場(開設前)の水質調査結果」第２表。左端の列に県名が 2 行に割れて (「北海」「道」) 入るので、
 * 列の文字をつなげてから県名を数える。余った文字があれば落とす。
 */
export function parseBeaches(pages, expected) {
  const fragments = [];
  for (const page of pages) {
    const lines = page.split('\n');
    const header = lines.findIndex((l) => /^名\s+号/.test(l));
    if (header < 0) continue;
    for (const line of lines.slice(header + 1)) {
      const m = /^\s{0,3}([一-龥]{1,3})(?=\s|$)/.exec(line);
      if (m) fragments.push(m[1]);
    }
  }
  const values = emptyCounts();
  let total = 0;
  const rest = fragments.join('').replace(new RegExp(FULL_NAMES, 'g'), (name) => { values[BY_NAME[name]] += 1; total += 1; return ''; });
  assert.match(rest, /^(?:都道府県名)?$/, `県名に余りがある (${rest})`);
  assert.equal(total, expected, `水浴場が ${total}`);
  return { values, total };
}

/** 国土交通省「都道府県別河川延長」。2 段組で、県ごとに 6 つの延長 (km) が並び、最後が合計。 */
export function parseRiverLengths(text) {
  assert.match(text, /都道府県別河川延長/);
  const values = {};
  let total;
  for (const m of text.matchAll(/([一-龥]+(?: [一-龥]+)*)((?:\s+[\d,]+\.\d){6})(?=\s|$)/g)) {
    const label = m[1].replace(/\s+/g, '');
    const length = Number(m[2].trim().split(/\s+/)[5].replaceAll(',', ''));
    if (label === '合計') { total = length; continue; }
    const code = CODE_BY_NAME.get(label);
    assert.ok(code && !(code in values), `県名が読めないか 2 つある (${label})`);
    values[code] = length;
  }
  assert.equal(Object.keys(values).length, PREFECTURES.length, `県が ${Object.keys(values).length}`);
  // 原典の注「端数処理の関係上、合計値が合わない場合がある」。各県の丸めは 0.05 以内
  assert.ok(Math.abs(sumOf(values) - total) <= 0.05 * 48, `県の和 ${sumOf(values)} と合計 ${total}`);
  return { values, total };
}
