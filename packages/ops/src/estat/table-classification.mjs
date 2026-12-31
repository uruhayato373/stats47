// e-Stat の一般の表・小地域の表を、対象の表番号を再生できる規則で全件に区分する (純粋関数)。
// ネットワーク・fs に触れない。入口は .claude/scripts/estat/classify-tables.mjs。
//
// なぜ要るか (2026-12-24): 採否の台帳は「題名に県・市区町村を含む表」34,898 件だけを母集団にしていて、
// 残りの約 19 万件に理由が無かった。表ごとの判断を手で書ける数ではないので、規則で決まる分は規則に任せ、
// 県・市区町村を比べられる最新の表だけを人の判断に残す。

import { PREFECTURE_COUNT } from "../../../area/mirror/prefectures.cjs";

/**
 * 最新の年がこれより前の表は、同じ内容の新しい指標があるかを先に確かめる。古いことだけを理由に外さない
 * (2026-12-31 オーナー: 新しい年が無い題材は、年を明示すれば古い年のランキングにも価値がある)。
 */
export const CURRENT_SINCE_YEAR = 2020;

export const CLASS_REASONS = {
  decided: "表ごとの採否を tables に書いた",
  used: "公開中の指標が使っている",
  superseded: "同じ題の表に、より新しい年の回がある。採否は代表の表と同じで、公開中の指標と値がつながる回は過去の年として足す",
  sibling: "同じ年・同じ題の表が複数ある (地域や品目で分割、または別の版)。採否は代表の表と同じ",
  "no-region": "地域を比べる軸が無い (全国だけの表)",
  "part-region": "地域の軸はあるが、地方・大都市・一部の県までで、47都道府県も市区町村もそろわない",
  comparable: "47都道府県か市区町村を比べられる最新の表。調査ごとの採否は surveys",
  "comparable-old": `47都道府県か市区町村を比べられるが、最新の年が${CURRENT_SINCE_YEAR}年より前の表。調査ごとの採否は oldRules`,
  unverified: "メタ情報を取得できず、地域の軸を確かめていない",
};

const ERA_DATE = /(平成|昭和|令和|大正|明治)?\s*(元|\d+)\s*(年度|年|月|回|次|四半期|期)(平均|分|末)?/g;

/** 題名から年・回・表番号を除き、回をまたいで同じ表を同じ文字列にする */
export function normalizeTitle(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(ERA_DATE, "#")
    .replace(/\d{4}/g, "#")
    .replace(/^\s*(表|第)?[\d\-－‐.\s]+(表)?/, "")
    .replace(/[\s\-－]+/g, "");
}

export const seriesKey = (row) => [row.code, normalizeTitle(row.sn), normalizeTitle(row.t)].join("|");

const ERA_START = { 昭和: 1925, 平成: 1988, 令和: 2018 };

/** 統計表の集まりの名前にある最後の年 ("平成８年～令和２年患者調査 平成20年患者調査 上巻" は 2008)。無ければ 0 */
function yearInName(name) {
  const found = [...String(name ?? "").normalize("NFKC").matchAll(/(昭和|平成|令和)\s*(元|\d+)\s*年|((?:19|20)\d{2})\s*年/g)].at(-1);
  if (!found) return 0;
  return found[3] ? Number(found[3]) : ERA_START[found[1]] + (found[2] === "元" ? 1 : Number(found[2]));
}

/** 調査年月 ("202201-202212"・202010・0) と、メタ情報の年のうち新しいほう。どちらも無ければ名前の年。分からなければ 0 */
export function latestYear(row, meta) {
  const fromSurvey = [...String(row.sd ?? "").matchAll(/((?:19|20)\d{2})\d{2}/g)].map((m) => Number(m[1]));
  const fromMeta = (meta?.years ?? []).map((y) => Number(String(y).slice(0, 4))).filter((y) => y >= 1900 && y <= 2100);
  return Math.max(0, ...fromSurvey, ...fromMeta) || yearInName(row.sn);
}

/** getMetaInfo の軸に含まれる代表 5 県 (北海道・青森・東京・大阪・沖縄) の数。県庁所在市の軸は北海道と沖縄を持たない */
const PROBE_PREFECTURES = 5;

function regionClass(meta) {
  if (!meta) return "unverified";
  const named = meta.named ?? [];
  const hasPrefectures = named.some(([, , count, hits]) => count >= PREFECTURE_COUNT && hits >= PROBE_PREFECTURES);
  if (meta.has47Pref || hasPrefectures) return "comparable";
  if (meta.areaKind === "municipality" && meta.areaCount >= PREFECTURE_COUNT) return "comparable";
  if (meta.areaKind === "prefecture-candidate" && meta.areaCount >= PREFECTURE_COUNT) return "comparable";
  return named.length > 0 || ["municipality", "prefecture", "prefecture-candidate"].includes(meta.areaKind) ? "part-region" : "no-region";
}

/**
 * @param {{ rows: Array<{id:string,code:string,sn:string,t:string,sd:unknown,up:string}>, metaById: Map<string, any>, usedIds: ReadonlySet<string>, decidedIds: ReadonlySet<string> }} input
 * @returns {Map<string, { class: string, representative: string }>} 全 rows が 1 件ずつ入る
 */
export function classifyTables({ rows, metaById, usedIds, decidedIds }) {
  const series = new Map();
  for (const row of rows) {
    const key = seriesKey(row);
    if (!series.has(key)) series.set(key, []);
    series.get(key).push(row);
  }
  const result = new Map();
  for (const members of series.values()) {
    const dated = members.map((row) => ({ row, year: latestYear(row, metaById.get(row.id)) }));
    dated.sort((a, b) => b.year - a.year || b.row.up.localeCompare(a.row.up) || b.row.id.localeCompare(a.row.id));
    const head = dated[0];
    const headMeta = metaById.get(head.row.id);
    // 年が分からない表は更新日で判断する。更新も古ければ古い表として扱う
    const headYear = head.year || Number(head.row.up.slice(0, 4));
    const region = regionClass(headMeta);
    const headClass = region === "comparable" && headYear < CURRENT_SINCE_YEAR ? "comparable-old" : region;
    for (const { row, year } of dated) {
      let cls;
      if (decidedIds.has(row.id)) cls = "decided";
      else if (usedIds.has(row.id)) cls = "used";
      else if (row === head.row) cls = headClass;
      else if (year < head.year) cls = "superseded";
      else cls = "sibling";
      result.set(row.id, { class: cls, representative: head.row.id });
    }
  }
  return result;
}

/** 小地域・メッシュの表を「調査 × 年 × 区画」の束にする。区画は 1km / 500m / 250m / 小地域 */
export function smallAreaBundle(row) {
  const name = String(row.sn ?? "").normalize("NFKC").toUpperCase();
  const mesh = /\((\d+)\s*(KM|M)\s*メッシュ\)/.exec(name);
  const grid = mesh ? `${mesh[1]}${mesh[2].toLowerCase()}` : name.includes("小地域") ? "small-area" : "other";
  return { statCode: row.code, year: Number(String(row.sd).slice(0, 4)), grid };
}

/**
 * 規則 (調査コード + 題の正規表現) を上から当て、最初に当たった規則の番号を返す。どれにも当たらなければ -1。
 * 規則は「対象の表番号を再生できる一括の判断」なので、当たらない表と、何にも当たらない規則はどちらも誤りとして扱う。
 */
export function matchRule(rules, row) {
  const text = `${row.sn ?? ""} ${row.t ?? ""}`.normalize("NFKC");
  return rules.findIndex((rule) => rule.statCode === row.code && (!rule.match || new RegExp(rule.match, "u").test(text)));
}
