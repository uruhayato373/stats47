#!/usr/bin/env node
/**
 * measure-expansion-impact.mjs — 公開した拡充ランキングの GSC 流入を計測しキューに反映する。
 *
 * ブログの measure-gsc-impact.mjs と同型。継続計測ループの「計測」担当。
 * 公開済 (status published/measured・key 有り) の queue エントリについて、最新 GSC の
 * /ranking/<key> の impressions/clicks を拾って gsc フィールドに書き込む。
 * → 次の build-expansion-queue が categoryTraffic に集計し、流入が付いたカテゴリの pending を優先する。
 *
 * 真実源: data/estat/expansion-queue.json (gsc を upsert)
 * 入力  : data/gsc/snapshots/<week>/pages.csv (最新週)
 *
 * Usage:
 *   node .claude/scripts/estat/measure-expansion-impact.mjs            # 最新週で計測
 *   node .claude/scripts/estat/measure-expansion-impact.mjs --week 2026-W28
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "../../../packages/ops/src/metrics/lib/measurement-cycle.mjs";
import { applyMeasurement, prefectureRankingKey } from "../../../packages/ops/src/estat/expansion-tracking.mjs";
import { datasetDir } from "../../../config/datasets.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..", "..");
const QUEUE_FILE = path.join(ROOT, `${datasetDir("estat.candidates")}/expansion-queue.json`);
const SNAP_DIR = path.join(ROOT, datasetDir("gsc.snapshots"));

const args = process.argv.slice(2);
const weekArg = args.includes("--week") ? args[args.indexOf("--week") + 1] : null;

function latestWeek() {
  const weeks = fs.readdirSync(SNAP_DIR)
    .filter((d) => /^\d{4}-W\d{2}$/.test(d) && fs.existsSync(path.join(SNAP_DIR, d, "pages.csv")))
    .sort();
  return weeks[weeks.length - 1];
}

const week = weekArg || latestWeek();
if (!week) { console.error("GSC snapshot 週が見つかりません"); process.exit(1); }

// pages.csv → key -> {imp,clk,ctr,pos}
const period = JSON.parse(fs.readFileSync(path.join(SNAP_DIR, week, "summary.json"), "utf8")).rolling28d;
const rows = parseCsv(readCsvParts(path.join(SNAP_DIR, week, "pages.csv")));
const gscByKey = new Map();
for (const row of rows) {
  const key = prefectureRankingKey(row.page);
  if (!key) continue;
  const fields = ["impressions", "clicks", "ctr", "position"];
  if (fields.some(f => !row[f]?.trim() || !Number.isFinite(Number(row[f])) || Number(row[f]) < 0))
    throw new Error("GSC 数値不正 " + key);
  gscByKey.set(key, Object.fromEntries(fields.map(f => [f, Number(row[f])])));
}

const q = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
let measured = 0, withTraffic = 0;
for (const e of q.queue) {
  if (!e.key || (e.status !== "published" && e.status !== "measured")) continue;
  applyMeasurement(e, period, week, gscByKey.get(e.key));
  if (!e.gsc) continue;
  measured++;
  if (e.gsc.impressions > 0) withTraffic++;
}
q.measuredAt = process.env.EXPANSION_QUEUE_NOW || new Date().toISOString();
q.measuredWeek = week;
fs.writeFileSync(QUEUE_FILE, JSON.stringify(q, null, 1));
console.log(`計測 (${week}): 公開済で GSC 一致 ${measured} 件 / うち表示あり ${withTraffic} 件`);
console.log("→ build-expansion-queue を再実行すると categoryTraffic に反映され、流入カテゴリの pending が優先される");
