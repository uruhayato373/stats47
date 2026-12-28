/**
 * ai-content run report (ローカルの claude CLI batch) を長期指標と最新ダイジェストに変換する。
 *
 * 入力: generate-parallel.ts --report の JSON (本文・prompt・API key は含まない)
 * 出力: data/ai-content/{history.csv,LATEST.md}
 * 同一 run_id は upsert し、workflow rerun で二重記録しない。
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { datasetDir } from "../../../../config/datasets.mjs";

const HEADER = [
  "date",
  "run_id",
  "model",
  "targets",
  "passed",
  "rejected",
  "failed",
  "skipped",
  "author_requests",
  "critic_requests",
  "input_tokens",
  "output_tokens",
  "thinking_tokens",
  "total_tokens",
  // 撤去した Gemini 経路のための 3 列。過去の行のために残し、新しい行は空欄
  "quota_failures",
  "preflight_requests",
  "preflight_status",
  // 末尾に追加 (既存行は空欄で読める)。API 換算費用。claude CLI の total_cost_usd 合計 (過去の Gemini の行は 0)。
  // Pro/Max OAuth で回した run では実請求ではない (換算値)。
  "cost_usd",
].join(",");

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function parseRows(csv) {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) return [];
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    return Object.fromEntries(HEADER.split(",").map((name, index) => [name, cells[index] ?? ""]));
  });
}

function toRow(report, runId) {
  if (!report || report.version !== 1 || !report.counters || !report.usage || !report.requests) {
    throw new Error("unsupported or incomplete ai-content run report");
  }
  return {
    date: String(report.completedAt ?? new Date().toISOString()).slice(0, 10),
    run_id: runId,
    model: report.resolvedModel ?? report.model ?? "unknown",
    targets: report.targets ?? 0,
    passed: report.counters.ok ?? 0,
    rejected: report.counters.rejected ?? 0,
    failed: report.counters.fail ?? 0,
    skipped: report.counters.skip ?? 0,
    author_requests: report.requests.author ?? 0,
    critic_requests: report.requests.critic ?? 0,
    input_tokens: report.usage.inputTokens ?? 0,
    output_tokens: report.usage.outputTokens ?? 0,
    thinking_tokens: report.usage.thinkingTokens ?? 0,
    total_tokens: report.usage.totalTokens ?? 0,
    cost_usd: Number((report.usage.costUsd ?? 0).toFixed(4)),
  };
}

function serializeRows(rows) {
  const names = HEADER.split(",");
  return `${HEADER}\n${rows.map((row) => names.map((name) => csvCell(row[name])).join(",")).join("\n")}\n`;
}

function latestMarkdown(row) {
  const attempted = Number(row.targets);
  const passed = Number(row.passed);
  const rate = attempted > 0 ? `${((passed / attempted) * 100).toFixed(1)}%` : "n/a";
  return `# Ranking AI content / latest run\n\n` +
    `- 更新日: ${row.date}\n` +
    `- run: ${row.run_id} (ローカル batch の local-<date>-<time>)\n` +
    `- モデル: ${row.model}\n` +
    `- 対象: ${row.targets} / PASS: ${row.passed} / REJECT: ${row.rejected} / FAIL: ${row.failed} / SKIP: ${row.skipped}\n` +
    `- 通過率: ${rate}\n` +
    `- APIリクエスト: author ${row.author_requests} / critic ${row.critic_requests}\n` +
    `- トークン: input ${row.input_tokens} / output ${row.output_tokens} / thinking ${row.thinking_tokens} / total ${row.total_tokens}\n` +
    `- 費用 (API 換算。OAuth 実行では実請求ではない): $${row.cost_usd}\n\n` +
    `> 生成本文と prompt は記録しません。詳細履歴は [history.csv](./history.csv) を参照してください。\n`;
}

export function recordAiContentRun({ report, runId, historyPath, latestPath }) {
  if (!runId) throw new Error("runId is required");
  const row = toRow(report, runId);
  const existing = existsSync(historyPath) ? parseRows(readFileSync(historyPath, "utf8")) : [];
  const rows = [...existing.filter((item) => item.run_id !== runId), row];
  mkdirSync(dirname(historyPath), { recursive: true });
  mkdirSync(dirname(latestPath), { recursive: true });
  writeFileSync(historyPath, serializeRows(rows));
  writeFileSync(latestPath, latestMarkdown(row));
  return row;
}

function argValue(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

export function main() {
  const argv = process.argv.slice(2);
  const reportPath = argValue(argv, "--report");
  const runId = argValue(argv, "--run-id");
  const outputDir = argValue(argv, "--out-dir") ?? datasetDir("ai-content.history");
  if (!reportPath) throw new Error("--report is required");
  if (!runId) throw new Error("--run-id is required");
  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  const row = recordAiContentRun({
    report,
    runId,
    historyPath: join(outputDir, "history.csv"),
    latestPath: join(outputDir, "LATEST.md"),
  });
  process.stdout.write(`[record-ai-content-run] run ${row.run_id}: PASS ${row.passed}/${row.targets}\n`);
}

export function cli() {
  try {
    main();
  } catch (error) {
    process.stderr.write(`[record-ai-content-run] ${error instanceof Error ? error.message : String(error)}\n`);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) cli();
