#!/usr/bin/env node
/**
 * 市区町村だけの指標に、都道府県版の取りこぼしが増えていないかを検査する (判定の本体は packages/ops/src/estat/ssds-level-coverage.mjs)。
 *
 * 社会・人口統計体系の市区町村の表を出典にした指標で、同じ項目が都道府県の表にもあるものを数える。
 * 既知の取りこぼしは基準 (.claude/config/ssds-level-coverage-baseline.json・縮小専用) に載っており、
 * 基準に無いものが増えたら落とす。直し方は、出典を都道府県の表にして entities に prefecture と city の両方を入れること
 * (市区町村の値は packages/data-configs/src/ingest/city-source.ts が同じ項目名で引く)。
 *
 * Usage:
 *   node .claude/scripts/estat/check-ssds-level-coverage.mjs            # 検査 (PR の検査・コミット前の検査)
 *   node .claude/scripts/estat/check-ssds-level-coverage.mjs --summary  # 件数だけ出す (週次の監査)
 *   node .claude/scripts/estat/check-ssds-level-coverage.mjs --shrink   # 解消した key を基準から消す
 *   node .claude/scripts/estat/check-ssds-level-coverage.mjs --list     # 取りこぼしの一覧 (JSONL)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { compareWithBaseline, findLevelGaps, parseMetricSource } from "../../../packages/ops/src/estat/ssds-level-coverage.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const BASELINE_FILE = path.join(ROOT, ".claude/config/ssds-level-coverage-baseline.json");
const METRICS_DIR = path.join(ROOT, datasetDir("metrics.definitions"));

const metrics = fs
  .readdirSync(METRICS_DIR)
  .filter((f) => f.endsWith(".ts") && f !== "index.ts")
  .map((f) => parseMetricSource(fs.readFileSync(path.join(METRICS_DIR, f), "utf8")))
  .filter(Boolean);
const { links } = JSON.parse(fs.readFileSync(path.join(ROOT, datasetPath("estat.ssds-level-links")), "utf8"));
const gaps = findLevelGaps(metrics, links);
const baseline = JSON.parse(fs.readFileSync(BASELINE_FILE, "utf8"));
const { added, resolved } = compareWithBaseline(gaps, baseline.keys);
const duplicates = gaps.filter((g) => g.duplicateOf).length;

const mode = process.argv[2];
if (mode === "--list") {
  for (const g of gaps) console.log(JSON.stringify(g));
} else if (mode === "--shrink") {
  if (added.length > 0) {
    console.error(`❌ 基準に無い取りこぼしが ${added.length} 件ある。基準は縮めるだけで、増やせない`);
    process.exit(1);
  }
  const keys = baseline.keys.filter((k) => !resolved.includes(k));
  fs.writeFileSync(BASELINE_FILE, `${JSON.stringify({ ...baseline, keys }, null, 1)}\n`);
  console.log(`基準を ${baseline.keys.length} 件から ${keys.length} 件へ縮めた`);
} else if (mode === "--summary") {
  console.log(`市区町村だけの指標で都道府県版を作れるもの: ${gaps.length} 件 (うち既存の都道府県の指標と同じ項目 ${duplicates} 件) / 基準 ${baseline.keys.length} 件`);
} else {
  for (const g of added) {
    const how = g.duplicateOf
      ? `都道府県の同じ項目を ${g.duplicateOf} が使っている。そちらの entities に city を足して 1 本にまとめる`
      : `出典を都道府県の表 ${g.prefStatsDataId} の ${g.prefCat01} にして、entities を ["prefecture", "city"] にする`;
    console.error(`✗ ${g.key} (${g.name}): 市区町村だけの指標だが、都道府県の表に同じ項目がある。${how}`);
  }
  if (resolved.length > 0) {
    console.error(`✗ 基準に残っているが、もう取りこぼしでない key が ${resolved.length} 件: ${resolved.slice(0, 5).join(", ")}${resolved.length > 5 ? " …" : ""}`);
    console.error("  node .claude/scripts/estat/check-ssds-level-coverage.mjs --shrink で基準から消す");
  }
  if (added.length > 0 || resolved.length > 0) process.exit(1);
  console.log(`✓ 都道府県版の取りこぼしは増えていない (既知 ${gaps.length} 件・基準 ${baseline.keys.length} 件)`);
}
