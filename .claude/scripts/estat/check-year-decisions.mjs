#!/usr/bin/env node
// 足さないと決めた年と題材の台帳 (data/estat/year-decisions/decisions.json) の整合検査。
// 判定の本体は packages/ops/src/estat/year-decisions.mjs。--pending で残りの候補を表示する。
import fs from "node:fs";
import path from "node:path";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { readTopLevel, validateYearDecisions } from "../../../packages/ops/src/estat/year-decisions.mjs";

const ledger = JSON.parse(fs.readFileSync(datasetPath("estat.year-decisions"), "utf8"));
const dir = datasetDir("metrics.definitions");
const keys = new Set([...ledger.excluded.flatMap(g => Object.keys(g.metrics)), ...ledger.pending.flatMap(p => p.metricKeys ?? [])]);
const metrics = new Map();
for (const key of keys) {
  const file = path.join(dir, `${key}.ts`);
  if (!fs.existsSync(file)) continue;
  const source = fs.readFileSync(file, "utf8");
  const years = readTopLevel(source, "years");
  if (years === undefined) throw new Error(`${file}: years を読めない`);
  metrics.set(key, { years, yearExclusions: readTopLevel(source, "yearExclusions") });
}
const errors = validateYearDecisions(ledger, metrics);
for (const e of errors) console.error("✗ " + e);
if (errors.length) process.exit(1);
if (process.argv.includes("--pending")) for (const p of ledger.pending) console.log(`${p.id}: ${p.next}`);
const years = gs => gs.reduce((n, g) => n + Object.values(g.metrics).flat().length, 0);
console.log(`✓ 足さないと決めた年 ${years(ledger.excluded)} (うち測り直しが要る ${years(ledger.excluded.filter(g => g.recheck))})・作らない題材 ${ledger.notAdopted.length}・未判断の候補 ${ledger.pending.length}`);
