import "server-only";

import path from "node:path";

import { projectRoot } from "./project-root";

/**
 * 作業の流れの状況 (いま判断すること・進行中・KPI・起票元ごとの行き先)。**読み取り専用**。
 *
 * ★集計は自前で持たず `packages/ops/src/management/backlog-kpi.cjs` を共有する。`npm run backlog:waits -- status`・
 *   docs:check・Slack 通知と同じ実体なので、画面の数と CLI の数がずれない。.cjs の読み込みは todo.ts と同じ eval("require")。
 */

export interface StatusCard {
  id: string | null;
  title: string;
  lane: string | null;
  kind: string | null;
  filed: string | null;
  due: string | null;
  waits: string[];
  /** 年間計画 (時期・観測待ち) にある */
  annual: boolean;
}

export interface StatusKpi {
  key: string;
  label: string;
  /** 復元できない値は null (画面では「未測定」) */
  value: number | null;
  goal: string | null;
  ok: boolean | null;
  note: string;
}

/** 枚数の収支。git の履歴を ID で追ったもの。期首 + 入った数 − 出た数 = 期末 */
export interface StatusBalance {
  days: number;
  from: string;
  opening: number;
  entered: { new: number; fromAnnual: number; reopened: number };
  out: { delivered: number; cleanup: number; merged: number; dropped: number; other: number; annual: number; unrecorded: number };
  closing: number;
  /** false なら履歴の読み落としがあり、数を信用しない */
  reconciled: boolean;
  newPerDelivered: number | null;
  lead: { n: number; mean: number | null; median: number | null; p90: number | null };
}

export interface BacklogStatus {
  today: string;
  limits: { wip: number; ownerDecisions: number };
  now: {
    decisions: { total: number; shown: StatusCard[] };
    critical: StatusCard[];
    wip: StatusCard[];
    automatic: StatusCard[];
    ownerActions: StatusCard[];
    measuring: { effects: number; checks: number };
    aged: (StatusCard & { lastTouched: string | null })[];
    overdue: StatusCard[];
    overdueEffects: { id: string; due: string }[];
  };
  flow: {
    weeks: { week: string; filed: number; closed: number }[];
    outcomes: { week: string; delivered: number; cleanup: number; merged: number; dropped: number; other: number }[];
    total: number;
    annualTotal: number;
    target: number;
  };
  sources: { source: string; detected: number | null; waiting: number | null; deliveredRate: number | null; open: number; delivered: number; cleanup: number; merged: number; dropped: number }[];
  balances: StatusBalance[];
  /** 無人の処理。runs が 0 のときの handled・closed は「まだ測れていない」で、失敗が無いことを意味しない */
  automation: { since: string; runs: number; handled: number; closed: number; ready: StatusCard[]; blocked: (StatusCard & { reason: string })[] };
  byExecutor: { executor: string; total: number; waiting: number; aged: number }[];
  slack: { lastSentAt: string | null; sent: number };
  kpis: StatusKpi[];
}

type KpiLib = { readStatus: (root: string, today: string) => BacklogStatus; formatKpiValue: (kpi: StatusKpi) => string };

const JST_DATE = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

function lib(): KpiLib {
  const nativeRequire = eval("require") as NodeRequire;
  return nativeRequire(path.join(projectRoot(), "packages/ops/src/management/backlog-kpi.cjs")) as KpiLib;
}

export type BacklogStatusView =
  | { status: BacklogStatus; kpiValues: Record<string, string>; error?: undefined }
  | { status: null; error: string };

export function backlogStatus(today = JST_DATE.format(new Date())): BacklogStatusView {
  try {
    const { readStatus, formatKpiValue } = lib();
    const status = readStatus(projectRoot(), today);
    return { status, kpiValues: Object.fromEntries(status.kpis.map((k) => [k.key, formatKpiValue(k)])) };
  } catch (error) {
    return { status: null, error: error instanceof Error ? error.message : String(error) };
  }
}
