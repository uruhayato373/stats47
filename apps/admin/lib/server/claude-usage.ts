import "server-only";

import { datasetDir } from "../../../../config/datasets.mjs";

import { fileExists, readCsv, wrap, type Wrapped } from "./state-io";

/**
 * Claude を無人実行する CI の 1 run 1 行の実績 (`claude-usage/history.csv`。record-claude-usage-ci.sh が書く)。
 * workflow ごとの集計・モデル・effort は model-usage の report (agent-models.ts の usage.ci) が持つので、
 * ここは日次の推移と、workflow ごとの run の一覧だけを返す。費用の合計は画面に 1 つだけ (usage.ci) 出す。
 */

export interface ClaudeUsageRun {
  date: string;
  workflow: string;
  limit: number | null;
  items: number | null;
  costUsd: number | null;
  durationMs: number | null;
  isError: boolean;
}

/** チャートの行として渡すので interface ではなく type (型エイリアスは添字付きの行の型に代入できる) */
export type ClaudeUsageDay = {
  date: string;
  cost: number;
  items: number;
  runs: number;
};

export interface ClaudeUsage {
  /** 新しい順 */
  runs: ClaudeUsageRun[];
  /** 古い順 */
  daily: ClaudeUsageDay[];
}

const num = (v: unknown): number | null => (v === "" || v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));

/** 日ごとの費用 (USD・小数 2 桁)・件数・run 数 (古い順)。runs は新しい順で渡す */
export function dailyUsage(runs: ClaudeUsageRun[]): ClaudeUsageDay[] {
  const byDate = new Map<string, ClaudeUsageDay>();
  for (const r of [...runs].reverse()) {
    const cur = byDate.get(r.date) ?? { date: r.date, cost: 0, items: 0, runs: 0 };
    cur.cost += r.costUsd ?? 0;
    cur.items += r.items ?? 0;
    cur.runs += 1;
    byDate.set(r.date, cur);
  }
  return [...byDate.values()].map((d) => ({ ...d, cost: Math.round(d.cost * 100) / 100 }));
}

export function claudeUsage(): Wrapped<ClaudeUsage> {
  return wrap(() => {
    const rel = `${datasetDir("claude.usage")}/history.csv`;
    if (!fileExists(rel)) throw new Error("history.csv が無い");
    const runs = readCsv(rel)
      .map((r) => ({
        date: String(r.date),
        workflow: String(r.workflow),
        limit: num(r.limit),
        items: num(r.items),
        costUsd: num(r.cost_usd),
        durationMs: num(r.duration_ms),
        isError: String(r.is_error) === "1",
      }))
      .reverse();
    return { runs, daily: dailyUsage(runs) };
  });
}
