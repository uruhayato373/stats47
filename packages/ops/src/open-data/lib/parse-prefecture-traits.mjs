/**
 * 「都道府県の特徴」の指標 (古墳・山・島・酒蔵など) の原典の表を読む純粋関数。
 * 入力は pdftotext -layout の 1 ページ分の文字列など。返り値は県コード → 値。
 * 公表された全国計との一致を必ず確かめ、合わなければ落とす。
 */
import assert from 'node:assert/strict';
import { PREFECTURES } from '../../../../area/mirror/prefectures.cjs';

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
