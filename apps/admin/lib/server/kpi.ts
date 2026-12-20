import { isoWeekRange } from "@stats47/ops/metrics/periods.mjs";
import "server-only";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { summarizeWeeklyRevenue, weeklyRevenueNode } from "@stats47/ops/metrics/weekly-revenue.mjs";

import { cached, fileExists, hasError, readCsv, readJson, statePath, TTL, wrap, type Wrapped } from "./state-io";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";

/**
 * KPI ツリーと商品の週次実売 (読み取り専用)。
 * - KPI の値・比較・状態・施策は週次 CI が書く measurement-cycle/latest.json が正典
 * - 目標は metrics.json から生成する kpi-tree.json が正典 (週次 CI の再生成を待たずに出すため id で結合する)
 * - 商品の週次実売は revenue-history.json を、週次 Issue と同じ関数 (product-revenue.mjs) で計算する
 */

const CYCLE = `${datasetDir("business.measurement-cycle")}/latest.json`;
const TREE = `${datasetDir("business-plan.state")}/kpi-tree.json`;
const REVENUE_HISTORY = `${datasetDir("revenue.authenticated")}/revenue-history.json`;

export interface KpiTarget {
  value: number;
  dueWeek: string;
  basis: string;
}

export interface KpiNode {
  id: string;
  label: string;
  tier: "nsm" | "driver" | "guardrail";
  unit: string;
  focus: boolean;
  status: string;
  value: string | null;
  previous: string | null;
  note?: string;
  /** 比べた相手の週 (28 日の値は 4 週前、1 週間の値は前の週) */
  compareWeek?: string;
  improvements: string[];
  target: KpiTarget | null;
}

export interface KpiSummary {
  week: string;
  compareWeek: string;
  generatedAt: string;
  nodes: KpiNode[];
  improvements: { active: number; maxActive: number; unlinked: string[]; noTarget: string[] };
  focusWithoutImprovements: string[];
}

interface CycleFile {
  week: string;
  generatedAt: string;
  kpiTree: Omit<KpiSummary, "week" | "generatedAt" | "nodes"> & { nodes: Omit<KpiNode, "target">[] };
}

export function readKpiSummary(): Wrapped<KpiSummary> {
  return cached("kpi-summary", TTL.weekly, () =>
    wrap(() => {
      const cycle = readJson<CycleFile>(CYCLE);
      const tree = fileExists(TREE) ? readJson<{ nodes: { id: string; label: string; unit: string; target?: KpiTarget }[] }>(TREE) : { nodes: [] };
      const definitions = new Map(tree.nodes.map((n) => [n.id, n]));
      // 週次収益の行は入力の記録から同じ関数で作り直す (CI の再生成前でも、ホームのタイルと表が同じ値になる)
      const revenue = readWeeklyRevenue(cycle.week);
      const revenueNode = hasError(revenue) ? null : weeklyRevenueNode(revenue);
      return {
        week: cycle.week,
        generatedAt: cycle.generatedAt,
        compareWeek: cycle.kpiTree.compareWeek,
        improvements: cycle.kpiTree.improvements,
        focusWithoutImprovements: cycle.kpiTree.focusWithoutImprovements,
        nodes: cycle.kpiTree.nodes.map((n) => ({
          ...n,
          ...(n.id === "weekly-revenue" && revenueNode ? revenueNode : {}),
          label: definitions.get(n.id)?.label ?? n.label,
          unit: definitions.get(n.id)?.unit ?? n.unit,
          target: definitions.get(n.id)?.target ?? null,
        })),
      };
    }),
  );
}

export interface WeeklyRevenueChannel {
  id: string;
  label: string;
  period: "week" | "month-to-date";
  status: "ok" | "unmeasurable";
  yen: number | null;
  inTotal: boolean;
  detail: string;
}

export interface WeeklyRevenue {
  week: string;
  weekStart: string;
  weekEnd: string;
  status: "ok" | "partial" | "unmeasurable";
  totalYen: number | null;
  measuredYen: number;
  channels: WeeklyRevenueChannel[];
}

const optionalJson = (rel: string) => (fileExists(rel) ? readJson<object>(rel) : null);

/** 収益の明細 (data/revenue/daily の全ファイル)。まだ 1 件も無ければ空 */
function readDailyRevenue(): object[] {
  const dir = statePath(datasetDir("revenue.daily"));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as object);
}

/**
 * KPI ツリーと同じ週の週次収益 (NSM) の内訳。計算は KPI ツリー (measurement-cycle) と同じ関数で、
 * 入力の記録をその場で読むので、週次 CI の再生成を待たずに最新の記録を反映する。
 */
export function readWeeklyRevenue(week: string): Wrapped<WeeklyRevenue> {
  return cached(`weekly-revenue:${week}`, TTL.weekly, () =>
    wrap(() => {
      const { monday, sunday } = isoWeekRange(week);
      const adsenseCsv = `${datasetDir("adsense.history")}/history.csv`;
      const result = summarizeWeeklyRevenue({
        week,
        weekStart: monday,
        weekEnd: sunday,
        asOf: new Date(`${sunday}T23:59:59Z`),
        adsenseHistory: fileExists(adsenseCsv) ? readCsv(adsenseCsv) : null,
        revenueHistory: optionalJson(REVENUE_HISTORY),
        authLatest: optionalJson(`${datasetDir("revenue.authenticated")}/latest.json`),
        a8Results: optionalJson(datasetPath("a8.results")),
        rakutenResults: optionalJson(datasetPath("rakuten.results")),
        daily: readDailyRevenue(),
      });
      return { ...result, weekStart: monday, weekEnd: sunday } as WeeklyRevenue;
    }),
  );
}
