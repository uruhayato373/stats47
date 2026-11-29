/**
 * revenue-weight — ページ種別ごとの AdSense 収益 (1,000 PV あたり) から candidate の重みを作る (pure)。
 *
 * 同じクリック増でも、着地するページ種別で AdSense 収益が数倍違う (2026-W47 はブログ ¥86・テーマ ¥27 / 1,000 PV)。
 * 候補の順を「検索の伸び × そのページで稼げる額」に向けるため、直近 N 週の収益 ÷ PV を種別ごとに足し上げ、
 * 最大の種別を 1 とした比を impact に掛ける。数値はコードに書かず、毎週 data/adsense/history-page-types.csv から作る。
 *
 * - 表が無い・週が足りない → null (重みを付けず従来の順のまま)。missing を 0 にしない。
 * - PV が少ない種別は種別 "other" の重みを使う (標本の少ない種別を極端な値で並べない)。
 */
import { classifyPageType } from "../../metrics/page-type.mjs";

/**
 * @param {Array<Record<string,string>>|null} historyRows history-page-types.csv の行
 * @param {{weeks:number, minPageViews:number}} cfg
 * @returns {{weeks:string[], weights:Record<string,number>, yieldPer1000Pv:Record<string,number>}|null}
 */
export function buildRevenueWeights(historyRows, cfg) {
  if (!Array.isArray(historyRows) || historyRows.length === 0) return null;
  const weeks = [...new Set(historyRows.map((r) => r.week))].sort().slice(-cfg.weeks);
  if (weeks.length < cfg.weeks) return null;
  const sums = new Map();
  for (const r of historyRows) {
    if (!weeks.includes(r.week)) continue;
    const pv = Number(r.page_views);
    const rev = Number(r.revenue_yen);
    if (!Number.isFinite(pv) || !Number.isFinite(rev)) continue;
    const s = sums.get(r.page_type) ?? { pv: 0, rev: 0 };
    s.pv += pv;
    s.rev += rev;
    sums.set(r.page_type, s);
  }
  const yieldPer1000Pv = {};
  for (const [type, s] of sums) {
    if (s.pv >= cfg.minPageViews) yieldPer1000Pv[type] = round((s.rev / s.pv) * 1000, 2);
  }
  const max = Math.max(0, ...Object.values(yieldPer1000Pv));
  if (!(max > 0) || yieldPer1000Pv.other == null) return null;
  const weights = {};
  for (const [type, y] of Object.entries(yieldPer1000Pv)) weights[type] = round(y / max, 4);
  return { weeks, weights, yieldPer1000Pv };
}

/** URL の重み。weights が null なら 1 (重み付けしない)。分類できない種別は "other" の重み。 */
export function revenueWeightForUrl(url, revenueWeights) {
  if (!revenueWeights) return { pageType: classifyPageType(url), weight: 1 };
  const pageType = classifyPageType(url);
  return { pageType, weight: revenueWeights.weights[pageType] ?? revenueWeights.weights.other };
}

function round(x, d) {
  const m = 10 ** d;
  return Math.round((x + Number.EPSILON) * m) / m;
}
