#!/usr/bin/env node
/**
 * 県名×市区町村ランキングの段階 (約 100 指標ずつ出す) の状況と、次の一手を出す (MUNI-PREF-RANKING-WAVES-01)。
 * 判定は packages/ops/src/ranking/municipality-prefecture-waves.mjs。毎週の監査 (npm run weekly:audits) が呼ぶ。
 *
 * 読むもの: 台帳 municipalities.prefecture-ranking・最新週の GSC の写し (gsc.snapshots の pages.csv)・
 * 市区町村の解説 (municipalities.ai-content)。書くものは無い。
 *
 * Usage: node .claude/scripts/municipalities/prefecture-ranking-waves.mjs [--json]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { formatWaves, summarizeWaves } from "../../../packages/ops/src/ranking/municipality-prefecture-waves.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function parseCsv(text) {
  const [header, ...lines] = text.trim().split(/\r?\n/);
  const columns = header.split(",");
  return lines.map((line) => {
    // page の URL にカンマは入らない (pages.csv は page,clicks,impressions,ctr,position)
    const cells = line.split(",");
    return Object.fromEntries(columns.map((column, index) => [column, cells[index]]));
  });
}

function latestGscWeek() {
  const dir = path.join(PROJECT_ROOT, datasetDir("gsc.snapshots").replace(/\/\{week\}.*$/, ""));
  const weeks = fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => /^\d{4}-W\d{2}$/.test(name)).sort() : [];
  for (const week of weeks.reverse()) {
    const file = path.join(dir, week, "pages.csv");
    if (fs.existsSync(file)) return { week, rows: parseCsv(readCsvParts(file)) };
  }
  return { week: null, rows: [] };
}

const ledger = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, datasetPath("municipalities.prefecture-ranking")), "utf8"));
const commentaryDir = path.join(PROJECT_ROOT, datasetDir("municipalities.ai-content"));
const commentaryDone = new Set(
  fs.existsSync(commentaryDir) ? fs.readdirSync(commentaryDir).filter((name) => name.endsWith(".json")).map((name) => name.slice(0, -5)) : []
);
const { week, rows } = latestGscWeek();
const summary = summarizeWaves(ledger, { today: new Date().toISOString().slice(0, 10), week, rows, commentaryDone });

console.log(process.argv.includes("--json") ? JSON.stringify(summary, null, 2) : formatWaves(summary));
