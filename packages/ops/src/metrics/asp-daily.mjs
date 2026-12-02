/**
 * ASP (A8・楽天) の月の成果から、収益の明細 (data/revenue/daily/<channel>-<YYYY-MM>.json) の 1 回分を作る (純関数)。
 *
 * A8 は stats47 だけの日別を取れない。日別のレポート (period-daily) は口座全体の値で doboku-note と分けられず、
 * サイト別 (site-summary) は月単位しかない。そこで、その月の stats47 の発生額が 0 円のときに限り、
 * 月初から観測日の前日までを「取得して 0 円だった日」として行なしの coverage にする (明細の約束で、
 * coverage に入って行の無い日は 0 として読まれる)。
 * 発生額が 0 円でない月は日に割れないので書かない (その月の週は判定不能のまま。欠測を 0 にしない)。
 */

import { addDays, jstDateOf } from "./periods.mjs";

const lastDayOf = (month) => {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
};

/**
 * @typedef {{batch:{channel:string, start:string, end:string, rows:Array<object>, observedAt:string, evidenceSha256?:string}|null, reason:string|null}} ZeroBatchResult
 * @typedef {{channel:string, month:string|null, occurredYen:number|null, observedAt:string}} ZeroMonthInput
 */

/**
 * @param {ZeroMonthInput} input
 *   occurredYen はその月の stats47 の発生額 (A8 は site-summary の発生金額、楽天は月の発生報酬)
 * @returns {ZeroBatchResult}
 */
export function zeroMonthBatch({ channel, month, occurredYen, observedAt }) {
  return zeroRangeBatch({ channel, startMonth: month, endMonth: month, occurredYen, observedAt });
}

/**
 * 複数の月をまとめた発生額 (A8 の画面は過去の月を指定すると当月までの通算を返す) から作る。
 * 通算が 0 円なら、発生額は負にならないので、範囲のどの日も 0 円と言える。
 * @param {{channel:string, startMonth:string|null, endMonth:string|null, occurredYen:number|null, observedAt:string, evidenceSha256?:string}} input
 * @returns {ZeroBatchResult}
 */
export function zeroRangeBatch({ channel, startMonth, endMonth, occurredYen, observedAt, evidenceSha256 }) {
  const label = startMonth === endMonth ? startMonth : `${startMonth}〜${endMonth}`;
  if (!/^\d{4}-\d{2}$/.test(startMonth ?? "") || !/^\d{4}-\d{2}$/.test(endMonth ?? "") || startMonth > endMonth) return { batch: null, reason: `月が読めない: ${label}` };
  if (occurredYen == null || !Number.isFinite(Number(occurredYen))) return { batch: null, reason: `${label} の発生額が読めない` };
  if (Number(occurredYen) !== 0) return { batch: null, reason: `${label} は発生額が ¥${occurredYen} あり日に割れない` };
  const observedDay = jstDateOf(new Date(observedAt));
  const yesterday = addDays(observedDay, -1);
  const end = yesterday < lastDayOf(endMonth) ? yesterday : lastDayOf(endMonth);
  const start = `${startMonth}-01`;
  if (end < start) return { batch: null, reason: `${label} は観測日 ${observedDay} の時点でまだ 1 日も終わっていない` };
  return { batch: { channel, start, end, rows: [], observedAt, ...(evidenceSha256 ? { evidenceSha256 } : {}) }, reason: null };
}

/**
 * A8 の site-summary の 1 行 (period "YYYYMM-YYYYMM"・grossRevenueYen・fetchedAt) を zeroMonthBatch の入力にする
 * @param {any} row
 * @returns {ZeroMonthInput}
 */
export function a8SiteSummaryInput(row) {
  const m = /^(\d{4})(\d{2})-(\d{4})(\d{2})$/.exec(row?.period ?? "");
  const month = m && m[1] === m[3] && m[2] === m[4] ? `${m[1]}-${m[2]}` : null;
  return { channel: "a8", month, occurredYen: row?.grossRevenueYen ?? null, observedAt: row?.fetchedAt };
}
