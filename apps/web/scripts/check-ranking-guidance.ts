/**
 * 全商品のサイト内の入口を検査し、結果を .local/data-packs/_prototypes/guidance-check.json に書く (DATA-PACK-ROLLOUT-01 PHASE 6)。
 * 検査の中身は src/features/products/lib/ranking-guidance.ts の checkGuidanceRoutes (web のテストと同じ関数)。
 *
 *   (cd apps/web && npx tsx scripts/check-ranking-guidance.ts)
 *   node .claude/scripts/products/verify-data-pack-rollout.mjs --only guidance
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { datasetDir } from "../../../config/datasets.mjs";
import { checkGuidanceRoutes } from "../src/features/products/lib/ranking-guidance";

const ROOT = path.resolve(__dirname, "../../..");
const commonDir = execFileSync("git", ["rev-parse", "--path-format=absolute", "--git-common-dir"], { cwd: ROOT, encoding: "utf8" }).trim();
const out = path.join(path.dirname(commonDir), ".local/data-packs/_prototypes/guidance-check.json");
const dir = path.join(ROOT, datasetDir("products.landing-evidence"));
const examples: Record<string, string[]> = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const e = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as { productId: string; examples: { id: string }[] };
  examples[e.productId] = e.examples.map((x) => x.id);
}
const products = checkGuidanceRoutes(Object.keys(examples).sort(), examples);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ schemaVersion: 1, generatedAt: new Date().toISOString(), products }, null, 2)}\n`);
for (const p of products) console.log(`${p.passed ? "✓" : "✗"} ${p.productId} 入口 ${p.routes}${p.failures.length ? ` ${p.failures.join(" / ")}` : ""}`);
if (products.some((p) => !p.passed)) process.exitCode = 1;
