#!/usr/bin/env node
/**
 * データ商品の全件検収の一覧を正本から作って表示する (書き込みなし)。DATA-PACK-ROLLOUT-01。
 *   npm run products:rollout            商品×工程・候補・差異の表
 *   npm run products:rollout -- --check 漏れ (未掲載・重複・理由なしの除外・根拠のない完了・技術的な未完了) があれば exit 1
 *   npm run products:rollout -- --json  JSON で出す
 * 管理画面 /product/ledger#rollout も同じ関数 (packages/ops/src/products/lib/data-pack-rollout-io.mjs) を使う。
 */
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRollout, loadRolloutInputs } from "../../../packages/ops/src/products/lib/data-pack-rollout-io.mjs";
import { PHASES, STATUS } from "../../../packages/ops/src/products/lib/data-pack-rollout.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const args = new Set(process.argv.slice(2));
const r = buildRollout(loadRolloutInputs(ROOT));
if (args.has("--json")) {
  console.log(JSON.stringify(r, null, 2));
} else {
  console.log(`# データ商品の全件検収 (商品台帳 ${r.asOf} 時点・GA4 ${r.measurement.week ?? "なし"})`);
  console.log(`母集団 ${r.matrix.length} 商品・開発候補 ${r.candidateRows.length} 件・母集団の異常 ${r.population.anomalies.length} 件`);
  console.log(`基準との差: 追加 ${r.baselineDiff.addedProducts.join(",") || "なし"} / 削除 ${r.baselineDiff.removedProducts.join(",") || "なし"} / 候補の追加 ${r.baselineDiff.addedCandidates.join(",") || "なし"} / 候補の削除 ${r.baselineDiff.removedCandidates.join(",") || "なし"}`);
  console.log("\n| 工程 | " + Object.values(STATUS).join(" | ") + " |");
  console.log("|---|" + Object.keys(STATUS).map(() => "---:").join("|") + "|");
  for (const p of r.phases) console.log(`| ${p.id} ${p.name} | ${Object.keys(STATUS).map((s) => p.counts[s]).join(" | ")} |`);
  console.log("\n| 商品 | " + PHASES.map((p) => p.id).join(" | ") + " | 必要販売数 | 次の作業 |");
  console.log("|---|" + PHASES.map(() => "---").join("|") + "|---:|---|");
  for (const row of r.matrix) console.log(`| ${row.productId} | ${PHASES.map((p) => row.phases[p.id].label).join(" | ")} | ${row.breakEven?.units ?? "—"} | ${row.nextAction} |`);
  console.log("\n| 候補 | 名前 | 採否 | 状態 | 理由 |\n|---|---|---|---|---|");
  for (const c of r.candidateRows) console.log(`| ${c.id} | ${c.name} | ${c.verdictLabel ?? "未記録"} | ${c.status.label} | ${c.reason ?? c.status.basis} |`);
  if (r.failures.length) console.log(`\n漏れ ${r.failures.length} 件:\n- ${r.failures.join("\n- ")}`);
}
if (args.has("--check") && r.failures.length) process.exitCode = 1;
