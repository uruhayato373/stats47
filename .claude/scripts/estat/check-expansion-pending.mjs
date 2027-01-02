#!/usr/bin/env node
// e-Stat の採否の台帳で、まだ展開していない (pending) 表と題材を数える。
// 外してよい理由は kind の 3 つだけ (定義が違う・値が誤り・値が無い)。それ以外の理由で excluded と書くと止める。
// 使い方: npm run estat:pending            … 件数を出す
//         npm run estat:pending -- --strict … pending が 1 件でもあれば失敗 (展開をやりきったかの確認)
import fs from "node:fs";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { readTableDecisionRows } from "../../../packages/ops/src/estat/table-decision-rows.mjs";

const KINDS = new Set(["different-definition", "value-error", "no-value"]);
const read = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const counts = new Map();
const problems = [];
const add = (name, row, weight = 1) => {
  const state = row.decision ?? row.status;
  if (state === "excluded" && !KINDS.has(row.kind)) problems.push(`${name}: excluded に kind が無い — ${String(row.reason).slice(0, 60)}`);
  if (state === "pending") counts.set(name, (counts.get(name) ?? 0) + weight);
};

const tables = read(datasetPath("estat.table-decisions"));
for (const row of tables.rules) add("データベースの表 (新しい年)", row, row.count);
for (const row of tables.oldRules) add("データベースの表 (古い年)", row, row.count);
for (const row of readTableDecisionRows()) add("データベースの表 (個別)", row);
for (const row of tables.smallArea) add("小地域の表", row, row.count);
for (const row of tables.files.classes) add("ファイルだけの調査", row, row.statCodes.length);
for (const row of tables.files.surveys) add("ファイルだけの調査", row);
const partRegion = tables.classes.find((c) => c.class === "part-region")?.count ?? 0;
if (partRegion > 0) counts.set("一部の県・市だけの表 (機械の区分 part-region。中身は未確認)", partRegion);

const fileDir = datasetDir("estat.file-metrics");
for (const name of fs.readdirSync(fileDir).filter((n) => n.endsWith(".json"))) {
  for (const row of read(`${fileDir}/${name}`).notAdopted ?? []) add("ファイルの表の題材", row);
}
for (const row of read(datasetPath("estat.year-decisions")).notAdopted) add("年の台帳の題材", row);

for (const problem of problems) console.error(`✗ ${problem}`);
const total = [...counts.values()].reduce((a, b) => a + b, 0);
for (const [name, count] of counts) console.log(`  ${name}: ${count}`);
console.log(`${total === 0 ? "✓" : "…"} 展開待ち ${total}`);
process.exitCode = problems.length > 0 || (process.argv.includes("--strict") && total > 0) ? 1 : 0;
