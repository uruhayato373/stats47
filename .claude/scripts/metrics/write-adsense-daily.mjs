#!/usr/bin/env node
/**
 * AdSense の日別の記録を、収益の明細 data/revenue/daily/adsense-<YYYY-MM>.json へ書く。
 *
 * 既定: 週次の CI が書いた data/adsense/snapshots/<週>/daily.csv をすべて読み、古い週から順に書く
 *       (同じ日を含む週が複数あれば、新しい取得で入れ替わる)。配信停止の期間 (0 円) も書く。
 * --api --from YYYY-MM-DD --to YYYY-MM-DD:
 *       CSV の欠けを AdSense Management API で取り直す (GOOGLE_ADSENSE_* の環境変数が要る。
 *       アカウントは GOOGLE_ADSENSE_ACCOUNT_ID。2026-10-11 より前は旧アカウントなので取れないことがある)
 *
 * 変換は packages/ops/src/metrics/adsense-daily.mjs、書き込みは write-revenue-daily.mjs。
 * 毎週の取得 (scripts/scheduled/measurement-collect-local.sh) が既定の形で呼ぶ。
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../config/datasets.mjs";
import { adsenseBatches, adsensePausedBatch, parseAdsenseDailyCsv } from "../../../packages/ops/src/metrics/adsense-daily.mjs";
import { writeDailyBatch } from "../../../packages/ops/src/metrics/write-revenue-daily.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
};

function write(batches) {
  let rows = 0;
  const months = new Set();
  for (const b of batches) {
    const r = writeDailyBatch(b, { root: ROOT });
    rows += r.rows;
    r.months.forEach((m) => months.add(m));
  }
  return { rows, months: [...months].sort() };
}

async function fromApi(from, to) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(to ?? "")) throw new Error("--from と --to を YYYY-MM-DD で渡す");
  const { createAdsenseClient } = await import("../../../packages/ops/src/google/google-client.cjs");
  const { fetchReport, flatten } = await import("../../../packages/ops/src/metrics/fetch-adsense-snapshot.mjs");
  const { jobByName } = await import("../../../packages/ops/src/metrics/lib/adsense-report-contract.mjs");
  const env = (name) => {
    const v = process.env[name];
    if (!v) throw new Error(`環境変数 ${name} が無い`);
    return v;
  };
  const adsense = createAdsenseClient({ clientId: env("GOOGLE_ADSENSE_CLIENT_ID"), clientSecret: env("GOOGLE_ADSENSE_CLIENT_SECRET"), refreshToken: env("GOOGLE_ADSENSE_REFRESH_TOKEN") });
  const report = await fetchReport(adsense, `accounts/${env("GOOGLE_ADSENSE_ACCOUNT_ID")}`, jobByName("daily"), from, to);
  return adsenseBatches(flatten(report), { observedAt: new Date().toISOString() });
}

function fromSnapshots() {
  const dir = join(ROOT, datasetDir("adsense.snapshots"));
  const batches = [];
  for (const week of readdirSync(dir).sort()) {
    const csv = join(dir, week, "daily.csv");
    if (!existsSync(csv)) continue;
    const manifestPath = join(dir, week, "manifest.json");
    // 取得時刻は manifest の generatedAt。manifest の無い古い週 (〜2026-W29) は、その CSV が最初にコミットされた時刻
    const observedAt = (existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")).generatedAt : null)
      ?? execFileSync("git", ["log", "--follow", "--format=%aI", "--", csv], { cwd: ROOT, encoding: "utf8" }).trim().split("\n").at(-1);
    if (!observedAt) throw new Error(`${week} の取得時刻が分からない (manifest も git の履歴も無い)`);
    batches.push(...adsenseBatches(parseAdsenseDailyCsv(readFileSync(csv, "utf8")), { observedAt }));
  }
  // 配信停止の期間は最初に書く (後から取得した実データがあれば入れ替わる)
  return [adsensePausedBatch({ observedAt: "2026-10-11T06:43:00.000Z" }), ...batches];
}

const batches = args.includes("--api") ? await fromApi(opt("--from"), opt("--to")) : fromSnapshots();
const result = write(batches);
console.log(`[adsense-daily] ${batches.length} 回分・${result.rows} 行を書いた (${result.months.join(", ") || "なし"})`);
