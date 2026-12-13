/**
 * 事業戦略 §5 のゲート表のうち、「計測」「トラフィック拡大」「商品横展開」の判定 (純関数・ファイルは読まない)。
 * 管理画面はこの結果を表示するだけにする (apps/admin/lib/strategy-gates.ts)。
 *
 * 状態は pass (通過) / fail (未達) / no-source (判定できない・判定を保留)。記録が欠けていれば未達にせず保留する。
 */

import { isoWeekOf, weekDiff } from "../effect-verdict/iso-week.mjs";

const PHASES = ["T1", "T2", "T3", "T4"];

/**
 * 「計測」の通過条件 (page type / device / placement 別に表示・クリック・収益を追える) を、AdSense の週次の内訳 3 本で判定する
 * (2026-12-13 オーナー決定。それまでは週次の取得を止めたアフィリエイト運用の measurementGate を写していた)。
 * 3 本とも最新の週の行があり、その週が判定日の前週までなら通過。1 本でも欠けるか古ければ未達。
 * @param {{ breakdowns: Array<{ label: string, weeks: string[] | null }>, asOf: string, maxLagWeeks?: number }} input
 *   weeks = その内訳の CSV の week 列 (読めなければ null)
 */
export function judgeAdsenseMeasurementGate({ breakdowns, asOf, maxLagWeeks = 2 }) {
  const currentWeek = isoWeekOf(asOf);
  const problems = [];
  const latest = [];
  for (const { label, weeks } of breakdowns) {
    if (!weeks) { problems.push(`${label}: 記録を読めない`); continue; }
    const last = [...weeks].filter(Boolean).sort().at(-1);
    if (!last) { problems.push(`${label}: 行が無い`); continue; }
    latest.push(`${label} ${last}`);
    const lag = weekDiff(last, currentWeek);
    if (lag > maxLagWeeks) problems.push(`${label}: 最新が ${last} で ${lag} 週前`);
  }
  if (breakdowns.length === 0) return { state: /** @type {const} */ ("no-source"), note: "AdSense の内訳の記録が指定されていない" };
  return {
    state: /** @type {"pass" | "fail"} */ (problems.length ? "fail" : "pass"),
    note: problems.length ? problems.join(" / ") : `AdSense の内訳 ${breakdowns.length} 本がそろっている (${latest.join("・")})`,
  };
}

/**
 * 「トラフィック拡大」の行を通過とする段階 (T1〜T4)。オーナー未決 (2026-11-30 の判断は「閾値と 28 日 PV を比べて
 * 現在の段階を出す」まで) なので null。null の間は、どの段階を選んでも結論が同じ場合 (どれも未到達・全部到達) だけ
 * 未達・通過を出し、それ以外は現在の段階を示して判定しない。
 * @type {string | null}
 */
export const TRAFFIC_PASS_PHASE = null;

/**
 * 事業戦略 §6「T1〜T4 のフェーズゲート」の表を閾値にする。閾値をコードに写さないため。
 * @param {{ header: string[], rows: string[][] } | null} table
 */
export function parseTrafficGates(table) {
  if (!table || table.header[0] !== "Phase" || table.header[1] !== "到達ゲート") {
    throw new Error("T1〜T4 のフェーズゲートの表が無いか、列が変わった (想定 Phase / 到達ゲート)");
  }
  const gates = table.rows.map(([phaseCell, gateCell]) => {
    const phase = /T\d/.exec(phaseCell ?? "")?.[0];
    const pv = /月(\d+)万 PV/.exec(gateCell ?? "");
    const clicks = /GSC finalized7d ([\d,]+) clicks\/週/.exec(gateCell ?? "");
    if (!phase || !pv) throw new Error(`フェーズゲートの行を読めない: ${phaseCell} | ${gateCell}`);
    return { phase, monthlyPv: Number(pv[1]) * 10_000, weeklyClicks: clicks ? Number(clicks[1].replace(/,/g, "")) : null };
  });
  if (gates.map((g) => g.phase).join() !== PHASES.join()) throw new Error(`フェーズゲートの表が T1〜T4 でない: ${gates.map((g) => g.phase).join("・")}`);
  return gates;
}

const num = (/** @type {number} */ value) => value.toLocaleString("ja-JP");

/**
 * 28 日 PV (GA4 Japan 確定 7 日 × 4 週) と同じ週の GSC 確定 7 日クリックから、到達した段階を出す。
 * 月間の閾値は 28/30 倍して 28 日と比べる (事業戦略 §6 の里程標の表と同じ換算)。
 * @param {{ gates: ReturnType<typeof parseTrafficGates>, week: string, pageviews28d: number | null, weeklyClicks: number | null, passPhase?: string | null }} input
 */
export function judgeTrafficGate({ gates, week, pageviews28d, weeklyClicks, passPhase = TRAFFIC_PASS_PHASE }) {
  const hold = (/** @type {string} */ reason) => ({ state: /** @type {const} */ ("no-source"), reached: null, note: `${week}: ${reason}ので判定を保留` });
  if (pageviews28d === null) return hold("28 日 PV の記録が無い");
  let reached = null;
  let next = null;
  for (const gate of gates) {
    const pvNeed = Math.round((gate.monthlyPv * 28) / 30);
    const pvMet = pageviews28d >= pvNeed;
    if (pvMet && gate.weeklyClicks !== null && weeklyClicks === null) return hold("週の検索クリックの確定値が無い");
    if (!pvMet || (gate.weeklyClicks !== null && weeklyClicks < gate.weeklyClicks)) {
      next = { ...gate, pvNeed };
      break;
    }
    reached = gate.phase;
  }

  let state;
  if (passPhase) state = reached !== null && PHASES.indexOf(reached) >= PHASES.indexOf(passPhase) ? "pass" : "fail";
  else if (reached === null) state = "fail";
  else state = next === null ? "pass" : "no-source";

  const parts = [`${week}: ${reached ? `${reached} まで到達` : "どの段階も未到達"}`];
  if (next) {
    const clicks = next.weeklyClicks === null ? "" : `、週の検索クリック ${weeklyClicks === null ? "記録なし" : num(weeklyClicks)} / ${num(next.weeklyClicks)}`;
    parts.push(`次の ${next.phase} は 28日 PV ${num(pageviews28d)} / ${num(next.pvNeed)}${clicks}`);
  }
  if (state === "no-source") parts.push("どの段階を通過とするかは未決");
  return { state: /** @type {"pass" | "fail" | "no-source"} */ (state), reached, note: parts.join("。") };
}

/**
 * 「商品横展開」の通過条件は「各商品の pilot に指標・判定日・停止条件がある」。実験の台帳の pilot (pilot 欄を持つ実験) の全件について、
 * 3 つがそろっているかを数える。判定日は、日付が決まる前でも「開始日 + N 日」の決め方があれば有りとする。
 * @param {Array<{ title: string, metricCount: number, hasJudgeRule: boolean, stopCriterion: string | null }>} pilots
 */
export function judgeProductExpansionGate(pilots) {
  if (pilots.length === 0) return { state: /** @type {const} */ ("no-source"), note: "実験の台帳に pilot が無い", lacking: [] };
  const lacking = pilots.flatMap((p) => {
    const missing = [p.metricCount > 0 ? null : "指標", p.hasJudgeRule ? null : "判定日", p.stopCriterion ? null : "停止条件"].filter(Boolean);
    return missing.length ? [`${p.title}: ${missing.join("・")}なし`] : [];
  });
  return {
    state: /** @type {"pass" | "fail"} */ (lacking.length ? "fail" : "pass"),
    note: lacking.length
      ? `pilot ${pilots.length} 件のうち ${lacking.length} 件で指標・判定日・停止条件のどれかが台帳に無い`
      : `pilot ${pilots.length} 件すべてに指標・判定日・停止条件がある`,
    lacking,
  };
}
