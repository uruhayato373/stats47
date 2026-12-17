/**
 * こども家庭庁「放課後児童健全育成事業 (放課後児童クラブ) の実施状況」(年ごとの PDF) から、
 * 47 都道府県の登録児童数と利用できなかった児童数 (待機児童数) を取り出す。入力は `pdftotext -layout` の出力。
 *
 * 表の県の行は指定都市・中核市を含まない。市の行が別に並ぶので、所在する県へ足して県全体の値にする。
 * 検算 (崩れたら投げる): 行ごとに 当年 - 前年 = 増減 / 47 県・指定都市・中核市の小計と総合計 = 行の和 /
 * 待機児童は、報告書の「マップ (都道府県別)」(指定都市・中核市を含む県の値) と 47 県すべてで一致。
 */
import { execFileSync } from 'node:child_process';
import { PREF_NAMES, PREFECTURE_COUNT } from '../../../../area/mirror/prefectures.cjs';

const TABLES = { registered: /放課後児童クラブ登録児童数（都道府県・指定都市・中核市別\s+対前年入り/, waiting: /利用できなかった児童数（待機児童数）（都道府県・指定都市・中核市別\s+対前年入り/ };
const NUM = '(?:[△▲]\\s*)?\\d[\\d,]*';
const ROW = new RegExp(`(\\d{1,3})\\s+([^\\d\\s△▲]+)\\s+(${NUM})\\s+(${NUM})\\s+(${NUM})(?=\\s|$)`, 'g');
const TOTAL = new RegExp(`(都道府県合計|指定都市合計|中核市合計|総合計)\\s+(${NUM})\\s+(${NUM})\\s+(${NUM})(?=\\s|$)`, 'g');

export function pdfToText(pdfPath) {
  return execFileSync('pdftotext', ['-layout', pdfPath, '-'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

const toNumber = (t) => Number(t.replace(/[△▲]\s*/, '-').replace(/,/g, ''));

function parseTable(page, name, prefNameByCity) {
  const prefs = new Map(PREF_NAMES.map((n) => [n, { current: 0, previous: 0 }]));
  const groups = { 都道府県合計: { current: 0, previous: 0 }, 指定都市合計: { current: 0, previous: 0 }, 中核市合計: { current: 0, previous: 0 } };
  const numbers = [];
  for (const [, no, label, a, b, d] of page.matchAll(ROW)) {
    const [current, previous, diff] = [a, b, d].map(toNumber);
    if (current - previous !== diff) throw new Error(`${name} ${label}: 当年 - 前年 != 増減`);
    const n = Number(no);
    const prefName = n <= PREFECTURE_COUNT ? label : prefNameByCity(label);
    const pref = prefs.get(prefName);
    if (!pref || (n <= PREFECTURE_COUNT && PREF_NAMES[n - 1] !== label)) throw new Error(`${name}: 県が決まらない行 ${no} ${label}`);
    const group = groups[n <= PREFECTURE_COUNT ? '都道府県合計' : n <= PREFECTURE_COUNT + 20 ? '指定都市合計' : '中核市合計'];
    for (const t of [pref, group]) { t.current += current; t.previous += previous; }
    numbers.push(n);
  }
  numbers.sort((x, y) => x - y);
  if (numbers.length < PREFECTURE_COUNT + 20 || numbers.some((n, i) => n !== i + 1)) throw new Error(`${name}: 行の番号が 1 から続いていない (${numbers.length} 行)`);
  const totals = Object.fromEntries([...page.matchAll(TOTAL)].map(([, label, a, b]) => [label, { current: toNumber(a), previous: toNumber(b) }]));
  const sum = { current: 0, previous: 0 };
  for (const [label, g] of Object.entries(groups)) for (const k of ['current', 'previous']) {
    if (totals[label]?.[k] !== g[k]) throw new Error(`${name}: ${label} (${k}) ${totals[label]?.[k]} != 行の和 ${g[k]}`);
    sum[k] += g[k];
  }
  for (const k of ['current', 'previous']) if (totals['総合計']?.[k] !== sum[k]) throw new Error(`${name}: 総合計 (${k}) が行の和と違う`);
  return { prefs, national: sum };
}

/** 待機児童マップの「県名 数値」。指定都市・中核市を含む県の値で、足し上げの照合に使う。 */
function parseMap(page) {
  const map = new Map();
  for (const line of page.split('\n')) {
    const m = line.match(/(?:^|\s)(\S{2,3}[都道府県])\s+(\d[\d,]*)\s*$/);
    if (m && PREF_NAMES.includes(m[1])) map.set(m[1], toNumber(m[2]));
  }
  if (map.size !== PREFECTURE_COUNT) throw new Error(`待機児童マップの県数 ${map.size}`);
  return map;
}

/** @param {(cityName: string) => string | undefined} prefNameByCity 指定都市・中核市の所在県 */
export function parseAfterSchoolClubs(text, prefNameByCity) {
  const pages = text.split('\f');
  const find = (re) => { const p = pages.find((x) => re.test(x) && x.includes('北海道')); /* 題名は目次にも出る */ if (!p) throw new Error(`表が見つからない: ${re}`); return p; };
  const registered = parseTable(find(TABLES.registered), '登録児童数', prefNameByCity);
  const waiting = parseTable(find(TABLES.waiting), '待機児童数', prefNameByCity);
  const map = parseMap(find(/利用できなかった児童（待機児童）マップ/));
  for (const [pref, v] of waiting.prefs) if (map.get(pref) !== v.current) throw new Error(`${pref}: 足し上げ ${v.current} != マップ ${map.get(pref)}`);
  return { registered, waiting };
}
