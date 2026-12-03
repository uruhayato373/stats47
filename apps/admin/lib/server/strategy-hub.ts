import "server-only";

import { datasetPath } from "../../../../config/datasets.mjs";
import { buildRequiredPv, type RequiredPv } from "../required-pv";
import { readKpiSummary } from "./kpi";
import { fileExists, hasError, mdTableAfter, readJson, readText } from "./state-io";
import { GATE_TABLE_DOC } from "./strategy-gates";

/**
 * 方針 (戦略の入口) の入力。正本はそれぞれの文書と台帳で、ここは読むだけ。
 * - 収益モデル: 戦略の文書の「収益モデル」の節の表 (主・補助・付加)
 * - 月の目標の広告収益に要る PV: KPI ツリーの site-pageviews・ad-yield
 * - 実験: 実験の台帳 (business.experiments) の状態ごとの件数
 */

/** 戦略の文書の収益モデルの節。見出しの番号が変わっても「収益モデル」を含む 2〜3 段の見出しで探す */
const REVENUE_MODEL_SECTION = /^#{2,3} .*収益モデル/;

export interface RevenueModelTable {
  header: string[];
  rows: string[][];
}

/** 表のセルの Markdown の印 (強調・コード・リンク) を外す。画面では素の文で出す */
function plain(cell: string): string {
  return cell
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .trim();
}

export function revenueModel(): RevenueModelTable | null {
  if (!fileExists(GATE_TABLE_DOC)) return null;
  const table = mdTableAfter(readText(GATE_TABLE_DOC), REVENUE_MODEL_SECTION);
  return table ? { header: table.header.map(plain), rows: table.rows.map((r) => r.map(plain)) } : null;
}

export function requiredPv(): (RequiredPv & { week: string }) | null {
  const kpi = readKpiSummary();
  if (hasError(kpi)) return null;
  const built = buildRequiredPv(kpi.nodes);
  return built ? { ...built, week: kpi.week } : null;
}

/** 終えていない実験の状態ごとの件数 (提案中・実行中・計測中・保留) */
export function experimentCounts(): Record<string, number> {
  const path = datasetPath("business.experiments");
  if (!fileExists(path)) return {};
  const { experiments } = readJson<{ experiments: { status: string }[] }>(path);
  const counts: Record<string, number> = {};
  for (const e of experiments) {
    if (e.status === "done" || e.status === "abandoned") continue;
    counts[e.status] = (counts[e.status] ?? 0) + 1;
  }
  return counts;
}
