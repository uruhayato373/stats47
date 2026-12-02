/**
 * AdSense の日別の記録を、収益の明細 (data/revenue/daily/adsense-<YYYY-MM>.json) の 1 回分 (batch) にする (純関数)。
 *
 * 入力は週次の CI が書く `data/adsense/snapshots/<週>/daily.csv` (AdSense Management API の DATE 別レポート) か、
 * 同じ列を API から取り直した行。書き込みは write-revenue-daily.mjs の writeDailyBatch が行う。
 *
 * - 見積り収益 (ESTIMATED_EARNINGS) は月の確定まで変わるので finality は provisional
 * - 値が 0 の行は書かない。取得した日は coverage に入るので、行の無い日は 0 として読まれる
 * - CSV にある日だけを coverage にする。日が飛んでいれば、続いている範囲ごとに batch を分ける (欠けた日を 0 にしない)
 * - 配信を止めていた 2026-08-29〜2026-10-10 は、収益が 0 円だった期間として行なしの coverage にする
 *   (根拠は adsense-revenue.mjs の ADSENSE_PAUSED_SINCE_WEEK と同じ配信停止の記録)
 */

import { addDays } from "./periods.mjs";

export const ADSENSE_PAUSED_RANGE = { start: "2026-08-29", end: "2026-10-10" };

/** CSV の列名 → 明細の種類 */
const KINDS = [
  { column: "ESTIMATED_EARNINGS", kind: "earnings", field: "amountYen" },
  { column: "PAGE_VIEWS", kind: "page-views", field: "quantity" },
  { column: "IMPRESSIONS", kind: "impressions", field: "quantity" },
  { column: "CLICKS", kind: "clicks", field: "quantity" },
];

const normalizeDate = (v) => String(v ?? "").trim().replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");

/**
 * daily.csv の本文を読む。列は見出し行の名前で引く (並びに依存しない)。
 * @param {string} text
 * @returns {Array<Record<string,string>>}
 */
export function parseAdsenseDailyCsv(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
  if (lines.length === 0) return [];
  const header = lines[0].split(",");
  if (!header.includes("DATE")) throw new Error("adsense daily.csv に DATE 列が無い");
  return lines.slice(1).map((line) => Object.fromEntries(line.split(",").map((v, i) => [header[i], v])));
}

/** 日付の一覧を、続いている範囲 ({start,end}) に分ける */
export function contiguousRuns(dates) {
  const sorted = [...new Set(dates)].sort();
  const runs = [];
  for (const d of sorted) {
    const last = runs.at(-1);
    if (last && addDays(last.end, 1) === d) last.end = d;
    else runs.push({ start: d, end: d });
  }
  return runs;
}

/**
 * レポートの行 (DATE と指標の列) を明細の batch にする。
 * @param {Array<Record<string,string|number>>} records
 * @param {{observedAt:string}} opts
 * @returns {Array<{channel:"adsense", start:string, end:string, rows:Array<object>, observedAt:string}>}
 */
export function adsenseBatches(records, { observedAt }) {
  const byDate = new Map();
  for (const r of records) {
    const date = normalizeDate(r.DATE);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`adsense の日付が読めない: ${r.DATE}`);
    byDate.set(date, r);
  }
  return contiguousRuns([...byDate.keys()]).map(({ start, end }) => {
    const rows = [];
    for (const [date, r] of [...byDate.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      if (date < start || date > end) continue;
      for (const { column, kind, field } of KINDS) {
        const raw = r[column];
        if (raw === undefined || raw === "") continue;
        const value = Number(raw);
        if (!Number.isFinite(value)) throw new Error(`adsense の ${column} が数値でない: ${date} ${raw}`);
        if (value === 0) continue;
        rows.push({ date, channel: "adsense", productId: null, kind, [field]: value, finality: "provisional", observedAt });
      }
    }
    return { channel: "adsense", start, end, rows, observedAt };
  });
}

/** 配信を止めていた期間 (収益 0 円) の batch */
export function adsensePausedBatch({ observedAt }) {
  return { channel: "adsense", ...ADSENSE_PAUSED_RANGE, rows: [], observedAt };
}
