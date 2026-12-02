/**
 * 回収記事 (recovered-n…) の無料ランキング記事の本文の図を、共通の型の画像へ差し替えるための準備。
 *  1. 固定コピー: 記事の対象ランキング (stats47Targets) と記事の年の 47 県の値を R2 values.json から chart-data にする
 *  2. 本文照合: 本文の 1 位 / 47 位の数値が固定コピーと合うか
 *  3. 差し替え計画: 本文の画像を直前の h2 で見分け、update-note-body-figures.mjs の --plan の 1 記事分を作る
 * 他の年へは決して切り替えない。正典: .claude/rules/note-image-assets.md 「問い型ランキングの旧カバー」
 */
import fs from 'node:fs';
import path from 'node:path';

import { datasetDir } from '../../../../config/datasets.mjs';
import { R2_PUBLIC_BASE_URL } from '../../../types/mirror/site-config.cjs';
import { PREFECTURE_COUNT, isPrefectureAreaCode } from '../../../area/mirror/prefectures.cjs';
import { statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';

export const RECOVERED_SOURCE = 'recovered-fixed-copy';

/** 停止は理由つきの Error で表す */
export class Blocked extends Error {
  constructor(reason, detail = '') {
    super(detail ? `${reason}: ${detail}` : reason);
    this.reason = reason;
  }
}

/** 記事の年。台帳 (published-audit) の year を優先し、無ければ題名の「【YYYY年版】」「YYYY年」から */
export function articleYear(article, auditYear) {
  if (Number.isInteger(auditYear)) return auditYear;
  const m = /【(\d{4})年/.exec(article.title ?? '') ?? /(\d{4})年/.exec(article.title ?? '');
  if (!m) throw new Blocked('year-unknown', article.title);
  return Number(m[1]);
}

/** 記事が対象にするランキングキー (ちょうど 1 つ) */
export function targetRankingKey(article) {
  const keys = [...new Set((article.stats47Targets ?? []).map((t) => /\/ranking\/([^/?#]+)/.exec(t)?.[1]).filter(Boolean))];
  if (keys.length !== 1) throw new Blocked('targets-not-single', `${keys.length} 件 ${keys.join(',')}`);
  return keys[0];
}

/** 指標定義 (data/metrics/<key>.ts) が unitless か */
export function metricIsUnitless(rankingKey, { root = process.cwd() } = {}) {
  const file = path.join(root, datasetDir('metrics.definitions'), `${rankingKey}.ts`);
  return fs.existsSync(file) && /"unitless":\s*true/.test(fs.readFileSync(file, 'utf8'));
}

/** 競争順位 (同値は同順位、次は飛ぶ)。value 降順 */
export function competitionRanks(values) {
  const sorted = [...values].sort((a, b) => b - a);
  return values.map((v) => sorted.indexOf(v) + 1);
}

/**
 * 固定コピー chart-data を作る。
 * @param {{key:string,title:string,stats47Targets:string[]}} article
 * @param {{fetchJson: (url:string)=>Promise<any>, year?: number, unitless?: boolean, base?: string, now?: string}} opts
 */
export async function buildRecoveredChartData(article, { fetchJson, year: auditYear, unitless = false, base = R2_PUBLIC_BASE_URL, now = new Date().toISOString() }) {
  const rankingKey = targetRankingKey(article);
  const year = articleYear(article, auditYear);
  const sourceKey = statsR2Key(rankingKey, 'prefecture');
  let doc;
  try { doc = await fetchJson(`${base}/${sourceKey}`); } catch (e) { throw new Blocked('values-unavailable', e.message); }
  const rows = (doc?.rows ?? []).filter((r) => String(r.yearCode) === String(year) && isPrefectureAreaCode(r.areaCode));
  if (rows.length === 0) throw new Blocked('year-missing', `${rankingKey} ${year}`);
  const codes = new Set(rows.map((r) => r.areaCode));
  if (rows.length !== PREFECTURE_COUNT || codes.size !== PREFECTURE_COUNT || rows.some((r) => !Number.isFinite(r.value))) throw new Blocked('rows-not-47', `${rankingKey} ${year}: ${rows.length} 行`);
  const units = [...new Set(rows.map((r) => (r.unit ?? '').trim()))];
  if (units.length !== 1 && !unitless) throw new Blocked('unit-inconsistent', units.join('|'));
  const ranks = competitionRanks(rows.map((r) => r.value));
  const data = rows
    .map((r, i) => ({ rank: ranks[i], area_code: r.areaCode, area_name: r.areaName, year: Number(year), value: r.value }))
    .sort((a, b) => a.rank - b.rank || a.area_code.localeCompare(b.area_code));
  return {
    _meta: { rankingKey, year: Number(year), source: RECOVERED_SOURCE, sourceKey, generatedAt: now },
    copy: { canonicalTitle: article.title },
    unit: unitless ? '' : units[0],
    data,
  };
}

const numbers = (text) => [...text.matchAll(/-?\d[\d,]*(?:\.\d+)?/g)].map((m) => ({ text: m[0], value: Number(m[0].replaceAll(',', '')), decimals: (m[0].split('.')[1] ?? '').length }));
const plain = (html) => html.replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ');
const nearly = (written, actual) => Math.abs(written.value - actual) <= 0.5 * 10 ** -written.decimals + 1e-9;

/**
 * 本文の「1位: ○○県（5.9％ …」「47位: ○○県（2.3％ …」が固定コピーと合うか。
 * 同順位のときは同順位の県のどれでもよい。本文に行が無ければ照合できないので止める
 */
export function checkBodyAgainstCopy(bodyHtml, chartData) {
  const text = plain(bodyHtml);
  const top = chartData.data.filter((r) => r.rank === 1);
  const last = chartData.data.at(-1);
  const bottom = chartData.data.filter((r) => r.value === last.value);
  const check = (label, rows) => {
    const m = new RegExp(`${label}[:：]\\s*([^\\s（(]+)[（(]\\s*([^）)\\n]*)`).exec(text);
    if (!m) throw new Blocked('body-unchecked', `${label} の行が本文に無い`);
    // 同順位は「東京都・神奈川県」のように並ぶ。全員が固定コピーの同順位の県で、先頭の数値が合うこと
    const names = m[1].split(/[・、,]/).filter(Boolean);
    const hit = names.length > 0 && names.every((n) => rows.some((r) => r.area_name === n)) ? rows.find((r) => r.area_name === names[0]) : undefined;
    const first = numbers(m[2])[0];
    if (!hit || !first || !nearly(first, hit.value)) throw new Blocked('body-differs', `${label} 本文 ${m[1]} ${m[2].slice(0, 20)} / 固定コピー ${rows.map((r) => `${r.area_name} ${r.value}`).join(',')}`);
  };
  check('1位', top);
  check('47位', bottom);
}

/** 画像 figure と、その直前の h2 の見出し */
export function imageFigures(body) {
  const out = [];
  const figure = /<figure\b[^>]*>\s*<img\b[^>]*>[\s\S]*?<\/figure>/g;
  for (let m; (m = figure.exec(body));) {
    const before = body.slice(0, m.index);
    const h2s = [...before.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)];
    const heading = h2s.length ? plain(h2s.at(-1)[1]).trim() : '';
    out.push({ heading, src: /\bsrc="([^"]*)"/.exec(m[0])?.[1] ?? '' });
  }
  return out;
}

const SLOTS = [
  ['map', /コロプレス|地図/],
  ['top', /^上位5/],
  ['bottom', /^下位5/],
  ['region', /地域別/],
];
export const slotOf = (heading) => SLOTS.find(([, re]) => re.test(heading))?.[0] ?? null;

/**
 * 本文の画像を見出しで見分け、plan の replacements (file は絶対パス、下位5 は null) を作る。
 * 地図・上位5・地域別が各ちょうど 1 枚、下位5 が 0 か 1 枚でなければ止める。他の画像は触らず untouched に出す
 * @param {string} bodyHtml
 * @param {{map:string, top:string, region:string}} files 差し替える PNG
 */
export function buildReplacements(bodyHtml, files) {
  const found = { map: [], top: [], bottom: [], region: [] };
  const untouched = [];
  for (const f of imageFigures(bodyHtml)) {
    const slot = slotOf(f.heading);
    if (slot) found[slot].push(f.src); else untouched.push({ heading: f.heading, src: f.src });
  }
  for (const slot of ['map', 'top', 'region']) {
    if (found[slot].length !== 1) throw new Blocked('slots-unidentified', `${slot} が ${found[slot].length} 枚`);
  }
  if (found.bottom.length > 1) throw new Blocked('slots-unidentified', `bottom が ${found.bottom.length} 枚`);
  const replacements = [
    { oldSrc: found.map[0], file: files.map },
    { oldSrc: found.top[0], file: files.top },
    ...found.bottom.map((oldSrc) => ({ oldSrc, file: null })),
    { oldSrc: found.region[0], file: files.region },
  ];
  const srcs = replacements.map((r) => r.oldSrc.split('?')[0]);
  if (new Set(srcs).size !== srcs.length) throw new Blocked('slots-unidentified', '同じ画像が複数の枠に使われている');
  if (untouched.some((u) => srcs.includes(u.src.split('?')[0]))) throw new Blocked('slots-unidentified', '触らない画像と同じ src');
  return { replacements, untouched, slots: Object.entries(found).filter(([, v]) => v.length).map(([k]) => k) };
}
