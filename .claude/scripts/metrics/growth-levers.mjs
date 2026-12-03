#!/usr/bin/env node
/**
 * 今週どの施策に張るかの表を出す (LLM を使わない)。計算は packages/ops/src/metrics/growth-levers.mjs。
 *
 *   node .claude/scripts/metrics/growth-levers.mjs [--week YYYY-Www] [--json]
 *
 * 入力: data/adsense/history-page-types.csv (週次の CI が書く) と .claude/todo/{backlog,annual}.md のカード。
 * 使い手: スキル .claude/skills/management/growth-levers/SKILL.md (agent growth-orchestrator)。
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { datasetDir } from "../../../config/datasets.mjs";
import { computeGrowthLevers, renderGrowthLevers } from "../../../packages/ops/src/metrics/growth-levers.mjs";

const ROOT = resolve(fileURLToPath(import.meta.url), "../../../..");
const require = createRequire(import.meta.url);
const { parseAnnual, parseBacklog } = require("../../../packages/ops/src/management/backlog-lib.cjs");

const args = process.argv.slice(2);
const weekIndex = args.indexOf("--week");

const csv = readFileSync(join(ROOT, datasetDir("adsense.snapshots"), "..", "history-page-types.csv"), "utf8").trim().split(/\r?\n/);
const header = csv[0].split(",");
const rows = csv.slice(1).map((line) => Object.fromEntries(line.split(",").map((v, i) => [header[i], v])));
const cards = [
  ...parseBacklog(readFileSync(join(ROOT, ".claude/todo/backlog.md"), "utf8")),
  ...parseAnnual(readFileSync(join(ROOT, ".claude/todo/annual.md"), "utf8")),
];

const result = computeGrowthLevers({ rows, cards, week: weekIndex >= 0 ? args[weekIndex + 1] : undefined });
console.log(args.includes("--json") ? JSON.stringify(result, null, 2) : renderGrowthLevers(result));
