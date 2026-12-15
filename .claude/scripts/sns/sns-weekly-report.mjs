#!/usr/bin/env node
/**
 * SNS Weekly Report Generator (data portion)
 *
 * data/sns/metric-snapshots/ から週次データを読み、
 * data/sns/weekly-reports/YYYY-Www.md (台帳 sns.weekly-reports) に
 * プラットフォーム別サマリ + 上位投稿表を生成。
 *
 * AI 分析・next action のコメントは `/sns-weekly-report` skill 経由で追記する設計
 * （自動化はデータ部のみ、定性判断は人 or Claude Routine で）。
 *
 * Usage:
 *   node .claude/scripts/sns/sns-weekly-report.mjs                     # 前週
 *   node .claude/scripts/sns/sns-weekly-report.mjs 2026-W19            # 指定週
 *   node .claude/scripts/sns/sns-weekly-report.mjs --dry-run
 */

import { experimentResults } from "../../../packages/ops/src/sns/lib/experiments.mjs";
import { counters, observedPosts } from "../../../packages/ops/src/sns/lib/observed-posts.mjs";
import { addDays, isoWeekOf, isoWeekRange, jstDateOf } from "../../../packages/ops/src/metrics/periods.mjs";
import { writeFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..", "..");
const require = createRequire(import.meta.url);
const store = require(path.join(PROJECT_ROOT, "packages/ops/src/sns/sns-metrics-store.cjs"));

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const WEEK_ARG = args.find((a) => /^\d{4}-W\d{2}$/.test(a));

function isoWeekToDates(weekId) {
  return isoWeekRange(weekId); // 正本は packages/ops/src/metrics/periods.mjs (JST の暦日で数える。SCRIPT-ISO-WEEK-UNIFY-01)
}

function getPreviousWeekId() {
  return isoWeekOf(jstDateOf(Date.now() - 7 * 86400000));
}

function buildReport(weekId, range, prevRange, current, previous) {
  const lines = [
    `# SNS Weekly Report — ${weekId}`,
    "",
    `取得日: ${range.monday} 〜 ${range.sunday}（前週: ${prevRange.monday} 〜 ${prevRange.sunday}）`,
    "",
    "## プラットフォーム別サマリ",
    "",
    "取得週ごとに投稿別の最新累積値を合計。公開本数や週内の増分とは異なる。IDなしは媒体内の外部キー単位。未取得は —、一部欠損時は観測分のみ。比較する投稿の集合は週によって異なる。",
    "",
    "| 取得週 | Platform | 観測投稿数 | IDなし | Views | Impressions | Reach | Likes | Comments | Shares | Saves |",
    "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  ];
  for (const [label, window] of [["当週", current], ["前週", previous]]) {
    if (!window.posts.length) lines.push(`| ${label} | 未計測 | — | — | — | — | — | — | — | — | — |`);
    for (const [p, t] of Object.entries(window.totals).sort()) {
      const values = counters.map((k) => t[k]?.toLocaleString("ja-JP") ?? "—");
      lines.push(`| ${label} | ${p} | ${t.posts} | ${t.unlinked} | ${values.join(" | ")} |`);
    }
  }
  return lines.join("\n") + "\n";
}

function buildTopPostsSection(rows) {
  const lines = [];
  lines.push(`## エンゲージメント上位 10 投稿`);
  lines.push("");
  lines.push(`| Platform | content_key | Eng | Likes | Comments | Shares | Saves |`);
  lines.push(`|---|---|---:|---:|---:|---:|---:|`);
  const top = rows.slice(0, 10);
  if (top.length === 0) {
    lines.push(`| (no data) | | | | | | |`);
  } else {
    for (const r of top) {
      lines.push(
        `| ${r.platform} | ${r.content_key || r.sns_post_id} | ${r.eng} | ${r.likes ?? ""} | ${r.comments ?? ""} | ${r.shares ?? ""} | ${r.saves ?? ""} |`
      );
    }
  }
  lines.push("");
  return lines.join("\n");
}

function experimentReport(rows) {
  const read = key => JSON.parse(readFileSync(path.join(PROJECT_ROOT, datasetPath(key)), "utf8"));
  const trials = read("sns.experiments").trials;
  const results = experimentResults(trials, read("sns.posts").posts, rows).filter(r => r.age != null);
  if (!results.length) return "## 表現比較\n\n当週に企画と投稿IDを照合できる観測なし。判定保留。\n";
  const lines = ["## 表現比較", "", "取得週の最新累積。比較候補は同じ入力版・媒体・経過満日数で双方に値のある項目のみ。", "",
    "| 企画 / 版 | 型 | 媒体 | 投稿 | 経過日 | 再生 | 表示 | 保存 | 共有 | 比較候補 |", "|---|---|---|---|---|---|---|---|---|---|"];
  for (const r of results) {
    const [ideaId, hash] = r.edition.split("/");
    const cells = [ideaId + "/" + hash.slice(0, 12), r.format + "/" + r.design, r.platform, "#" + r.id, r.age,
      r.views, r.impressions, r.saves, r.shares, r.paired ? "あり" : "なし"];
    lines.push("| " + cells.map(value => value ?? "—").join(" | ") + " |");
  }
  return lines.join("\n") + "\n";
}

function main() {
  const weekId = WEEK_ARG || getPreviousWeekId();
  const range = isoWeekToDates(weekId);
  const prevWeekId = isoWeekOf(addDays(range.monday, -7));
  const prevRange = isoWeekToDates(prevWeekId);

  const currentRows = store.readByRange(range.monday, range.sunday);
  const prevRows = store.readByRange(prevRange.monday, prevRange.sunday);
  const current = observedPosts(currentRows);
  const previous = observedPosts(prevRows);

  const reportData = buildReport(weekId, range, prevRange, current, previous);
  const reportTop = buildTopPostsSection(current.ranked) + "\n" + experimentReport(currentRows);

  const aiPlaceholder = [
    `## 分析・next action`,
    ``,
    `> このセクションは \`/sns-weekly-report ${weekId}\` skill（または週次レビュー Claude Routine）で追記される。`,
    `> 自動生成時点ではデータ部のみ生成。`,
    ``,
  ].join("\n");

  const body = reportData + "\n" + reportTop + "\n" + aiPlaceholder;

  const outDir = path.join(PROJECT_ROOT, datasetDir("sns.weekly-reports"));
  const outPath = path.join(outDir, `${weekId}.md`);

  if (DRY_RUN) {
    console.log(body);
    console.error(`[dry-run] would write to ${outPath}`);
    return;
  }

  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  // 既存ファイルがあって `## 分析・next action` 以下が AI 編集済みなら、その部分は保持する
  if (existsSync(outPath)) {
    const existing = readFileSync(outPath, "utf-8");
    const m = existing.match(/## 分析・next action[\s\S]*$/);
    if (m && !m[0].includes("このセクションは")) {
      const dataAndTop = reportData + "\n" + reportTop + "\n";
      writeFileSync(outPath, dataAndTop + m[0], "utf-8");
      console.log(`✓ Updated data portion, preserved analysis: ${outPath}`);
      return;
    }
  }

  writeFileSync(outPath, body, "utf-8");
  console.log(`✓ Wrote ${outPath}`);
}

main();
