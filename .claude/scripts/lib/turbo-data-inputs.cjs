#!/usr/bin/env node
/**
 * turbo.json の build・lint・type-check・test が共有する「data/ の inputs」の正本 (PACKAGES-DEPS-FOLLOWUP-01)。
 *
 * turbo の inputs には共有の変数が無く、同じ 30 行が 4 つの task に複製されていた。生成物を手で直すと片方だけ変わるので、
 * ここを唯一の正本にして turbo.json へ書き出し、check-workspace-contract.cjs が一致を検査する (TURBO_DATA_INPUTS_DRIFT)。
 * 足す・消すときはこのファイルの DATA_INPUT_PATTERNS を直し、`npm run turbo:inputs` で turbo.json を更新する。
 *
 *   node .claude/scripts/lib/turbo-data-inputs.cjs           # turbo.json を正本から書き直す
 *   node .claude/scripts/lib/turbo-data-inputs.cjs --check   # 一致を検査 (ずれたら exit 1)
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..", "..");

/** data/ のうち、ビルド・検査・テストの結果を変える入力 (repo root 相対) */
const DATA_INPUT_PATTERNS = [
  "data/metrics/**/*.ts",
  "data/metric-sources/**/*.ts",
  "data/themes/catalogs/*.json",
  "data/themes/viewpoints/*.json",
  "data/themes/japan/*.json",
  "data/themes/sources/*.json",
  "data/municipalities/catalog/*.json",
  "data/areas/**/*.json",
  "data/products/packs/*.json",
  "data/products/packs/datasets/*.json",
  "data/products/kindle/*.json",
  "data/note/series.json",
  "data/ads/*.json",
  "data/affiliate/ledger/*.json",
  "data/site/url-history/*.json",
  "data/geo/ksj/*.json",
  "data/geo/analyses/*.json",
  "data/geo/source-pages/*.json",
  "data/geo/infra-history/*.json",
  "data/open-data/**/*.json",
  "data/surveys/master/*.json",
  "data/surveys/analysis-units/*.json",
  "data/surveys/editorial/*.json",
  "data/categories/*.json",
  "data/categories/topics/*.json",
  "data/business-plan/plan/metrics.json",
  "data/source-inventory/policies/*.json",
  "data/source-inventory/japan-zue/*.json",
  "data/ranking/hooks/*.json",
  "data/data-quality/allowlists/*.json",
];

/** 上の inputs を持つ turbo の task */
const DATA_INPUT_TASKS = ["build", "lint", "type-check", "test"];

function expectedInputs() {
  return ["$TURBO_DEFAULT$", ...DATA_INPUT_PATTERNS.map((p) => `$TURBO_ROOT$/${p}`)];
}

/** turbo.json (parse 済み) と正本のずれを文字列で返す。無ければ空配列 */
function findDrift(turbo) {
  const expected = JSON.stringify(expectedInputs());
  const drift = [];
  for (const task of DATA_INPUT_TASKS) {
    const actual = turbo?.tasks?.[task]?.inputs;
    if (JSON.stringify(actual) !== expected) drift.push(task);
  }
  return drift;
}

function main() {
  const file = path.join(ROOT, "turbo.json");
  const turbo = JSON.parse(fs.readFileSync(file, "utf8"));
  const drift = findDrift(turbo);
  if (process.argv.includes("--check")) {
    if (drift.length > 0) {
      console.error(`turbo.json の inputs が正本 (turbo-data-inputs.cjs) とずれている task: ${drift.join(", ")}。npm run turbo:inputs で書き直す`);
      process.exit(1);
    }
    console.log("turbo.json の data inputs は正本と一致");
    return;
  }
  for (const task of DATA_INPUT_TASKS) turbo.tasks[task].inputs = expectedInputs();
  fs.writeFileSync(file, `${JSON.stringify(turbo, null, 2)}\n`);
  console.log(drift.length > 0 ? `turbo.json を更新: ${drift.join(", ")}` : "変更なし");
}

if (require.main === module) main();

module.exports = { DATA_INPUT_PATTERNS, DATA_INPUT_TASKS, expectedInputs, findDrift };
