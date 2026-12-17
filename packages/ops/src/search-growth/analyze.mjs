#!/usr/bin/env node
/**
 * analyze — normalized Observation から決定的に candidate を生成し candidates.json を書く。
 * 正典: .claude/skills/analytics/search-growth/reference/platform-contract.md。
 *   node .claude/scripts/search-growth/analyze.mjs
 */
import { buildCandidates, DEFAULT_CONFIG } from "./lib/scoring.mjs";
import { carryOverStatuses } from "./lib/triage.mjs";
import { PROJECT_ROOT } from "./lib/sources.mjs";
import { PATHS, readJson, readLatestObservations, writeJson, currentIsoWeek } from "./lib/state.mjs";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { buildRevenueWeights } from "./lib/revenue-weight.mjs";
import { readCsv } from "../metrics/update-history-csv.mjs";
import { PAGE_TYPES_HISTORY_FILE } from "../metrics/lib/adsense-page-types.mjs";
import { datasetDir } from "../../../../config/datasets.mjs";

export function analyze({ observations, pastEffects = {}, prevCandidates = [], revenueWeights = null, now = new Date().toISOString() }) {
  const built = buildCandidates(observations, { config: DEFAULT_CONFIG, pastEffects, revenueWeights, now });
  // 週次再構築で人間承認の lifecycle (approved/in-progress 等) を消さない
  const candidates = carryOverStatuses(built, prevCandidates);
  const byType = {};
  for (const c of candidates) byType[c.type] = (byType[c.type] ?? 0) + 1;
  return { generatedAt: now, count: candidates.length, byType, candidates };
}

export function main() {
  const now = new Date().toISOString();
  const latest = readLatestObservations();
  if (!latest) {
    console.error("[analyze] latest.json が無い。先に normalize を実行してください。");
    process.exit(1);
  }
  const pastEffects = readJson(PATHS.pastEffects, {})?.urls ?? {};
  const prevCandidates = readJson(PATHS.candidates, {})?.candidates ?? [];
  const history = readCsv(path.join(PROJECT_ROOT, datasetDir("adsense.history"), PAGE_TYPES_HISTORY_FILE));
  const revenueWeights = buildRevenueWeights(history?.rows ?? null, DEFAULT_CONFIG.revenueWeight);
  if (!revenueWeights) console.warn("[analyze] AdSense のページ種別収益が足りないため重み付けなしで並べる");
  const result = analyze({ observations: latest.observations, pastEffects, prevCandidates, revenueWeights, now });
  writeJson(PATHS.candidates, {
    generatedAt: now,
    week: currentIsoWeek(),
    sourceHealth: latest.sources,
    config: DEFAULT_CONFIG,
    revenueWeights,
    count: result.count,
    byType: result.byType,
    candidates: result.candidates,
  });
  console.log(`[analyze] candidates=${result.count}`);
  console.log(`[analyze] by type: ${JSON.stringify(result.byType)}`);
  console.log(`[analyze] wrote ${PATHS.candidates.replace(PROJECT_ROOT + "/", "")}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
