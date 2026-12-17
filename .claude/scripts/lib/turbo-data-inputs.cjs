#!/usr/bin/env node
/**
 * turbo.json の build の inputs を正本にして、lint・type-check・test へ同じ並びを写す (PACKAGES-DEPS-FOLLOWUP-01)。
 *
 * turbo の inputs には共有の変数が無く、同じ 30 行が 4 つの task に複製されている。片方だけ直すと、data/ を変えても
 * 古い結果が使い回される task が出るので、check-workspace-contract.cjs が一致を検査する (TURBO_DATA_INPUTS_DRIFT)。
 * 足す・消すときは turbo.json の build だけを直し、`npm run turbo:inputs` で残りへ写す。
 *
 *   node .claude/scripts/lib/turbo-data-inputs.cjs           # build の inputs を残りの task へ写す
 *   node .claude/scripts/lib/turbo-data-inputs.cjs --check   # 一致を検査 (ずれたら exit 1)
 */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "..", "..");

/** build の inputs をそのまま使う task */
const DATA_INPUT_TASKS = ["lint", "type-check", "test"];

/** build と inputs が違う task を返す。無ければ空配列 */
function findDrift(turbo) {
  const expected = JSON.stringify(turbo?.tasks?.build?.inputs);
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
      console.error(`turbo.json の inputs がbuild とずれている task: ${drift.join(", ")}。npm run turbo:inputs で書き直す`);
      process.exit(1);
    }
    console.log("turbo.json の data inputs は build と一致");
    return;
  }
  for (const task of DATA_INPUT_TASKS) turbo.tasks[task].inputs = turbo.tasks.build.inputs;
  fs.writeFileSync(file, `${JSON.stringify(turbo, null, 2)}\n`);
  console.log(drift.length > 0 ? `turbo.json を更新: ${drift.join(", ")}` : "変更なし");
}

if (require.main === module) main();

module.exports = { DATA_INPUT_TASKS, findDrift };
