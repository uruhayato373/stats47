#!/usr/bin/env node
// 県版候補の例外の台帳 (data/estat/ssds-level-exceptions/decisions.json) の整合検査。
// 判定の本体は packages/ops/src/estat/ssds-level-exceptions.mjs。
import fs from "node:fs";
import path from "node:path";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { verifiedProposal } from "../../../packages/ops/src/estat/expansion-tracking.mjs";
import { validateLedger } from "../../../packages/ops/src/estat/ssds-level-exceptions.mjs";

const read = id => JSON.parse(fs.readFileSync(datasetPath(id), "utf8"));
const dir = datasetDir("metrics.definitions");
const metricKeys = new Set(fs.readdirSync(dir).filter(f => f.endsWith(".ts") && f !== "index.ts")
  .map(f => /^\s*["']?key["']?:\s*["']([^"']+)["']/m.exec(fs.readFileSync(path.join(dir, f), "utf8"))?.[1]).filter(Boolean));
const ledger = read("estat.ssds-level-exceptions");
const queue = read("estat.expansion-queue").queue;
const errors = validateLedger(ledger, {
  queueIds: new Set(queue.map(e => e.id)),
  settledIds: new Set(queue.filter(e => e.status !== "candidate").map(e => e.id)),
  audit: read("estat.expansion-audit"), metricKeys, verifiedProposal });
for (const e of errors) console.error("✗ " + e);
if (errors.length) process.exit(1);
const by = Object.groupBy(ledger.decisions, d => d.decision);
console.log(`✓ 県版候補の例外 ${ledger.decisions.length} 件 (統合 ${by.merge?.length ?? 0}・独立 ${by.independent?.length ?? 0}・保留 ${by.hold?.length ?? 0}・対象外 ${by.exclude?.length ?? 0}) と指標候補 ${ledger.indicatorCandidates.length} 件`);
