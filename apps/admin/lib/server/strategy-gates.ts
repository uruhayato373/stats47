import "server-only";

import { judgeAdsenseMeasurementGate, judgeProductExpansionGate, judgeTrafficGate, parseTrafficGates } from "@stats47/ops/metrics/strategy-gate-judges.mjs";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { adminStatPilotProgress } from "../admin-stat-pilot";
import { buildGateBoard, type GateBoard, type GateInputs, gateRowsFromTable } from "../strategy-gates";
import { adsSummary } from "./ads";
import { pilotBoard } from "./pilot-board";
import { revenueSummary } from "./revenue";
import { hasError, mdTableAfter, readCsv, readJson, readText, wrap } from "./state-io";

/**
 * 事業戦略の文書 §5 のゲート表と、各行の判定元の state を読む。**読み取り専用**。
 * 判定は持たない: 表は文書を解析し、状態は /ads/results と /strategy/revenue が出しているのと同じ read model から引く
 * (同じ state を別の読み方で二重に読まない)。対応づけは lib/strategy-gates.ts。
 * B2B基盤 の行には、行政向け商品の聞き取りの件数を聞き取り台帳から出す (lib/admin-stat-pilot.ts)。
 * トラフィック拡大と商品横展開は、記録を読んで画面の外の判定関数 (strategy-gate-judges.mjs) に渡す。
 */

export const GATE_TABLE_DOC = "docs/00_プロジェクト管理/02_事業戦略.md";
const GATE_SECTION = /^## 5\. /;
export const ADMIN_STAT_INTERVIEWS_PATH = datasetPath("products.interviews");
export const TRAFFIC_GATE_DOC = "docs/00_プロジェクト管理/02_事業戦略.md";
const TRAFFIC_GATE_SECTION = /^### T1〜T4 のフェーズゲート/;

interface CycleKpi {
  week: string;
  kpiTree: { nodes: Array<{ id: string; status: string; value: string | null }> };
}

const finite = (value: unknown): number | null =>
  value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;

/** 閾値は事業戦略の文書 §6 の表、28 日 PV は週次の計測サイクル、週の検索クリックは同じ週の GSC 確定 7 日 */
function readTraffic(): GateInputs["traffic"] {
  const traffic = wrap(() => {
    const gates = parseTrafficGates(mdTableAfter(readText(TRAFFIC_GATE_DOC), TRAFFIC_GATE_SECTION));
    const cycle = readJson<CycleKpi>(datasetPath("business.measurement-cycle"));
    const pv = cycle.kpiTree.nodes.find((n) => n.id === "site-pageviews");
    const search = readCsv(datasetPath("gsc.history-finalized")).find((r) => r.week === cycle.week);
    return judgeTrafficGate({
      gates,
      week: cycle.week,
      pageviews28d: pv?.status === "ok" ? finite(pv.value) : null,
      // 欠けた日がある週の合計は少なく出るので使わない
      weeklyClicks: search && finite(search.missing_days) === 0 ? finite(search.clicks_finalized7d) : null,
    });
  });
  return hasError(traffic) ? null : traffic;
}

function readProductExpansion(): GateInputs["productExpansion"] {
  const board = pilotBoard();
  if (board.error) return null;
  return judgeProductExpansionGate(
    board.rows.map((r) => ({ title: r.title, metricCount: r.metrics.length, hasJudgeRule: r.hasJudgeRule, stopCriterion: r.criteria.stop })),
  );
}

export interface StrategyGateBoard extends GateBoard {
  source: string;
  error: string | null;
}

/** 計測ゲートが見る AdSense の内訳 (事業戦略 §5「計測」の page type / device / placement) */
const ADSENSE_BREAKDOWNS = [
  { label: "page type", file: "history-page-types.csv" },
  { label: "device", file: "history-devices.csv" },
  { label: "placement", file: "history-placements.csv" },
] as const;

function readAdsenseMeasurement(asOf: string): GateInputs["adsenseMeasurement"] {
  const dir = datasetDir("adsense.history");
  const breakdowns = ADSENSE_BREAKDOWNS.map(({ label, file }) => {
    const rows = wrap(() => readCsv(`${dir}/${file}`));
    return { label, weeks: hasError(rows) ? null : rows.map((r) => String(r.week)) };
  });
  return judgeAdsenseMeasurementGate({ breakdowns, asOf });
}

function readInputs(): GateInputs {
  const interviews = wrap(() => readJson(ADMIN_STAT_INTERVIEWS_PATH));
  const ads = adsSummary();
  const revenue = revenueSummary();
  const adsense = revenue.coverage.find((c) => c.channel === "AdSense");
  const asOf = new Date().toISOString();
  return {
    adsenseMeasurement: readAdsenseMeasurement(asOf),
    pilotReadiness:
      hasError(ads.pilot) || !ads.pilot.readiness
        ? null
        : { ...ads.pilot.readiness, generatedAt: ads.pilot.generatedAt ?? null },
    adsenseCoverage: adsense ? { state: adsense.state, note: adsense.note } : null,
    adminStatPilot: adminStatPilotProgress(hasError(interviews) ? null : interviews),
    traffic: readTraffic(),
    productExpansion: readProductExpansion(),
    asOf,
  };
}

export function strategyGateBoard(): StrategyGateBoard {
  try {
    const rows = gateRowsFromTable(mdTableAfter(readText(GATE_TABLE_DOC), GATE_SECTION));
    return { source: GATE_TABLE_DOC, ...buildGateBoard(rows, readInputs()), error: null };
  } catch (e) {
    return { source: GATE_TABLE_DOC, rows: [], issues: [], error: e instanceof Error ? e.message : String(e) };
  }
}
