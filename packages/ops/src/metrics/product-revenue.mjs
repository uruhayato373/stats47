/**
 * 商品の週次実売 (純関数)。週次 Issue の NSM 節 (nsm-revenue-lines.mjs) と KPI ツリーの「有料購入」
 * (measurement-cycle.mjs) が同じ計算を使う。
 *
 * 第一の入力は収益の明細 `data/revenue/daily` (日 × 商品 × 種類)。その週の 7 日を明細が覆うチャネルは明細の集計を使う。
 * 覆わないときだけ、取得 1 回につき 1 点の `data/authenticated/revenue-history.json` (summarize.mjs が書く) に戻る。
 * revenue-history はチャネルごとに意味が違うので、足し方もチャネルごとに固定する。
 * - kdp      … Reports の日別「電子書籍ロイヤリティ見積り」と有料注文数。7 日そろった週だけ合計する。
 *              見積りは確定ロイヤリティではないので金額は週次の合計に入れない (オーナー契約・
 *              AUTHENTICATED-MEASUREMENT-ACTIVATION-01 の停止条件)。有料注文数だけを件数に入れる
 * - note     … 売上 API の「今月の売上」(手数料控除前) と締め済みの月別売上 (closedMonths)。
 *              同じ月なら今月の売上の増分、月をまたいだら「前月の締め額 − 基準点の今月売上 + 週末の今月売上」
 *
 * ココナラは 2026-10-19 に撤退した (出品は受付休止・取得を停止) ので数えない。過去の観測は revenue-history.json に残る。
 *
 * 欠測は 0 にしない。判定できない理由を note に書き、status を unmeasurable にする。
 */

import { summarizePeriod } from "./revenue-rollup.mjs";

export const REVENUE_CHANNELS = ["kdp", "note"];

const yen = (value) => `¥${Number(value ?? 0).toLocaleString("ja-JP")}`;

function entriesOf(history, channel) {
  const entries = Array.isArray(history?.entries) ? history.entries : [];
  return entries.filter((e) => e?.channel === channel && typeof e.date === "string").sort((a, b) => a.date.localeCompare(b.date));
}

/** @returns {ChannelWeek} */
function kdpWeek(entries, { weekStart, weekEnd }) {
  const days = entries.filter((e) => e.date >= weekStart && e.date <= weekEnd);
  const unique = new Map(days.map((e) => [e.date, e]));
  if (unique.size < 7) return { status: "unmeasurable", note: `日別の観測 ${unique.size}/7 日` };
  const rows = [...unique.values()];
  return {
    status: "ok",
    yen: rows.reduce((sum, e) => sum + (Number(e.royaltyYen) || 0), 0),
    count: rows.reduce((sum, e) => sum + (Number(e.paidOrders) || 0), 0),
    basis: "ロイヤリティ見積り 7 日分・合計に含めない",
    estimate: true,
  };
}

/** @returns {ChannelWeek} */
function noteWeek(entries, { weekStart, weekEnd }) {
  const end = entries.filter((e) => e.date <= weekEnd).at(-1);
  if (!end) return { status: "unmeasurable", note: "今週末までの観測が無い" };
  if (end.date < weekStart) return { status: "unmeasurable", note: `最終観測 ${end.date} が週より前` };
  const base = entries.filter((e) => e.date < weekStart).at(-1);
  if (!base) return { status: "unmeasurable", note: `週初め前の基準点が無い (最初の観測 ${entries[0].date})` };
  let delta = end.monthToDateYen - base.monthToDateYen;
  if (end.month !== base.month) {
    const closed = end.closedMonths?.[base.month];
    const skipped = Object.keys(end.closedMonths ?? {}).some((m) => m > base.month && m < end.month);
    if (!Number.isFinite(closed) || skipped) return { status: "unmeasurable", note: `${base.month} の締め額が読めない` };
    delta = closed - base.monthToDateYen + end.monthToDateYen;
  }
  if (!Number.isFinite(delta) || delta < 0) return { status: "unmeasurable", note: "売上が減っている (返金か画面の変更)" };
  return { status: "ok", yen: delta, count: null, basis: `販売額・手数料控除前 ${base.date}→${end.date}` };
}

/**
 * 収益の明細 (data/revenue/daily) がその週の 7 日を覆っていれば、明細の集計を使う。覆っていなければ null
 * @param {Array<object>} daily
 * @param {string} channel
 * @param {{ weekStart: string, weekEnd: string }} window
 * @returns {ChannelWeek|null}
 */
function dailyWeek(daily, channel, { weekStart, weekEnd }) {
  const d = summarizePeriod(daily, { channel, start: weekStart, end: weekEnd });
  if (d.status !== "ok") return null;
  if (channel === "kdp") {
    return { status: "ok", yen: d.revenueYen ?? 0, count: d.orders, basis: "日別の明細 7 日分・ロイヤリティ見積り・合計に含めない", estimate: true };
  }
  return { status: "ok", yen: d.revenueYen ?? 0, count: d.orders, basis: `日別の明細 7 日分${d.provisional ? "・未確定を含む" : ""}` };
}

/**
 * @typedef {{ status: "ok"|"unmeasurable", yen?: number, count?: number|null, basis?: string, note?: string, estimate?: boolean }} ChannelWeek
 * @param {{ revenueHistory: object|null, weekStart: string, weekEnd: string, daily?: Array<object> }} input
 *   daily は収益の明細の全 doc。明細で 7 日がそろうチャネルは明細を使い、そろわないときだけ revenueHistory に戻る
 * @returns {{ channels: Record<string, ChannelWeek>, status: "ok"|"unmeasurable", yen: number|null, count: number|null }}
 */
export function weeklyProductRevenue({ revenueHistory, weekStart, weekEnd, daily = [] }) {
  const window = { weekStart, weekEnd };
  const channels = {
    kdp: dailyWeek(daily, "kdp", window) ?? kdpWeek(entriesOf(revenueHistory, "kdp"), window),
    note: dailyWeek(daily, "note", window) ?? noteWeek(entriesOf(revenueHistory, "note"), window),
  };
  const all = Object.values(channels);
  const complete = all.every((c) => c.status === "ok");
  return {
    channels,
    status: complete ? "ok" : "unmeasurable",
    yen: complete ? all.filter((c) => !c.estimate).reduce((sum, c) => sum + c.yen, 0) : null,
    count: complete && all.every((c) => c.count != null || c.yen === 0) ? all.reduce((sum, c) => sum + (c.count ?? 0), 0) : null,
  };
}

const LABEL = { kdp: "KDP", note: "note" };

/** チャネル別の 1 行説明 (週次 Issue 用)。
 * @param {string} name
 * @param {ChannelWeek} result */
export function describeChannel(name, result) {
  if (result.status !== "ok") return `${LABEL[name]} 判定不能（${result.note}）`;
  const count = result.count == null ? "" : `・${result.count} 件`;
  return `${LABEL[name]} ${result.estimate ? "見積り " : ""}${yen(result.yen)}${count}（${result.basis}）`;
}
