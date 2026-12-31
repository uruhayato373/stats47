/**
 * 指標の定義 (`data/metrics/*.ts`) の型検査。全件を 1 つの tsc で見るとメモリが足りないので、分けて流す。
 * `tsc --noEmit` は、定義を並べた `src/registry-source.ts` を対象から外している (tsconfig.json の exclude)。
 *
 * 使い方: node packages/data-configs/scripts/type-check-metrics.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

import { METRIC_DEFINITIONS_DIR } from "../../../config/paths.mjs";

const SHARD_SIZE = 4000;
const PARALLEL = 2;
const root = resolve(import.meta.dirname, "../../..");
const dir = join(root, METRIC_DEFINITIONS_DIR);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts")).sort().map((f) => join(dir, f));
if (files.length === 0) throw new Error(`指標の定義がありません: ${dir}`);

const work = join(root, "node_modules/.cache/stats47", `type-check-metrics-${process.pid}`);
mkdirSync(work, { recursive: true });
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");

const shards = [];
for (let i = 0; i < files.length; i += SHARD_SIZE) shards.push(files.slice(i, i + SHARD_SIZE));
const total = shards.length;

const run = (shard, index) =>
  new Promise((done) => {
    const config = join(work, `tsconfig.${index}.json`);
    writeFileSync(config, JSON.stringify({
      extends: join(root, "packages/data-configs/tsconfig.json"),
      compilerOptions: { noEmit: true, incremental: false, composite: false },
      include: [],
      files: shard,
    }));
    spawn(process.execPath, [tsc, "-p", config], { cwd: root, stdio: "inherit" }).on("close", (code) => done(code === 0));
  });

let failed = 0;
const queue = shards.map((shard, index) => [shard, index]);
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) if (!(await run(...next))) failed++;
}));
rmSync(work, { recursive: true, force: true });
console.log(`[type-check:metrics] ${files.length} 件を ${total} 組で検査: ${failed === 0 ? "型の誤りなし" : `${failed} 組で失敗`}`);
process.exit(failed === 0 ? 0 : 1);
