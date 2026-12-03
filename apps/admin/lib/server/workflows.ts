import "server-only";

import { fileExists, readJson, wrap } from "./state-io";

/**
 * GitHub Actions workflow の一覧 (読み取り専用)。
 * gh は管理画面から呼ばない (子プロセスを起動しない契約)。`.claude/scripts/ci/workflow-catalog.mjs`
 * (`npm run ci:workflows`・`npm run admin` の前にも実行) が書いた .local/ci/workflows.json を読む (GitHub から作り直す手元の写しで、git に置かない)。
 * workflow の実行と cron の健全性はこの 1 ファイルだけが持つ (週次レビューの ci-health も同じファイルを書く)。
 */

export interface WorkflowRun {
  databaseId: number;
  createdAt: string;
  conclusion: string | null;
  status: string;
  event: string;
  url: string;
  headBranch: string;
}
/** cron の健全性 (schedule の実行だけを見た判定。workflow-health-core.mjs が単一の実装) */
export interface WorkflowCronHealth {
  unhealthy: boolean;
  failureStreak: number;
  lastSuccessAt: string | null;
  daysSinceSuccess: number | null;
  everSucceeded: boolean;
  recentFailures: Array<{ id: number | null; at: string | null; conclusion: string | null }>;
  runsInspected: number;
  schedule: { code: string | null; expectedAt: string; deadlineAt: string; lastRunAt: string | null; graceHours: number } | null;
}
export interface WorkflowEntry {
  file: string;
  name: string;
  purpose: string | null;
  triggers: string[];
  schedules: Array<{ cron: string; jst: string }>;
  state: string;
  runs: WorkflowRun[];
  last: WorkflowRun | null;
  lastSuccessAt: string | null;
  failureStreak: number;
  successRate: number | null;
  inspected: number;
  /** cron を持つ workflow だけ。取得に失敗したときも無い (健全とはみなさない) */
  health?: WorkflowCronHealth;
}
export interface WorkflowCatalog {
  generatedAt: string;
  perWorkflow: number;
  scheduleRuns: number;
  minStreak: number;
  errors: Array<{ file: string; kind: "runs" | "schedule"; error: string }>;
  workflows: WorkflowEntry[];
}

/** .claude/scripts/ci/workflow-catalog.mjs の OUT と同じ置き場。両方を同時に変える */
export const WORKFLOW_CATALOG = ".local/ci/workflows.json";

export function workflowCatalog() {
  return wrap((): WorkflowCatalog | null => (fileExists(WORKFLOW_CATALOG) ? readJson<WorkflowCatalog>(WORKFLOW_CATALOG) : null));
}

/** 健全性の区分。cron を持たない workflow と、取得に失敗した workflow は判定できない (unknown) */
export function healthState(w: WorkflowEntry): "unhealthy" | "healthy" | "unknown" {
  if (!w.health) return "unknown";
  return w.health.unhealthy ? "unhealthy" : "healthy";
}

/** 健全性の理由を 1 文にする (詳細のパネルに出す) */
export function healthReason(w: WorkflowEntry, minStreak: number): string {
  const h = w.health;
  if (!h) return w.schedules.length > 0 ? "cron の実行の取得に失敗したので、健全とはみなさない。" : "定期実行が無いので、cron の健全性は見ない。";
  const reasons: string[] = [];
  if (h.schedule?.code === "scheduled_run_stale") reasons.push("予定の枠に定期実行が起動していない");
  if (h.schedule?.code === "scheduled_run_missing") reasons.push("定期実行が一度も起動していない");
  if (h.failureStreak >= minStreak) reasons.push(`定期実行が ${h.failureStreak} 回連続で失敗している`);
  if (reasons.length > 0) return `${reasons.join("。")}。`;
  if (h.runsInspected === 0) return "定期実行の記録がまだ無い。";
  return `直近 ${h.runsInspected} 回の定期実行に、連続した失敗も予定枠の取りこぼしも無い。`;
}

/** 定期実行の頻度。cron (UTC) の日が数値なら毎月、曜日が数値なら毎週、どちらも * なら毎日 */
export type Cadence = "daily" | "weekly" | "monthly" | "none";
export function cadenceOf(w: Pick<WorkflowEntry, "schedules">): Cadence {
  const cron = w.schedules[0]?.cron;
  if (!cron) return "none";
  const [, , dom, , dow] = cron.trim().split(/\s+/);
  if (dom !== "*") return "monthly";
  if (dow !== "*") return "weekly";
  return "daily";
}

/** 日本時間で次に動く順に並べるためのキー (月の日・曜日・時・分)。日本時間は UTC+9 なので日付をまたぐ分を足す */
export function scheduleSortKey(w: Pick<WorkflowEntry, "schedules">): number {
  const cron = w.schedules[0]?.cron;
  if (!cron) return Number.MAX_SAFE_INTEGER;
  const [min, hour, dom, , dow] = cron.trim().split(/\s+/);
  const minutes = Number(hour) * 60 + Number(min) + 9 * 60;
  const nextDay = minutes >= 24 * 60 ? 1 : 0;
  const day = dom !== "*" ? Number(dom) + nextDay : dow !== "*" ? ((Number(dow.split(",")[0]) + nextDay) % 7 || 7) : 0;
  return day * 24 * 60 + (minutes % (24 * 60));
}
