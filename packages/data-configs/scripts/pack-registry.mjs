/**
 * 指標の定義 (`src/registry-source.ts` が並べる `data/metrics/*.ts`) を 1 本の控えにまとめる。`src/registry.ts` が子プロセスで呼ぶ。
 *
 * 控えは 1 行目が「読んだファイルと更新時刻・大きさ」、2 行目が定義の JSON。途中の状態を読ませないよう、別名で書いてから置き換える。
 *
 * 使い方: node packages/data-configs/scripts/pack-registry.mjs <registry-source.ts> <控えのパス>
 */
import assert from "node:assert";
import { mkdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

import { build } from "esbuild";

const [source, output] = process.argv.slice(2);
if (!source || !output) throw new Error("使い方: pack-registry.mjs <registry-source.ts> <控えのパス>");

const cwd = dirname(source);
const { outputFiles, metafile } = await build({
  absWorkingDir: cwd,
  entryPoints: [source],
  bundle: true,
  write: false,
  metafile: true,
  format: "cjs",
  platform: "node",
  logLevel: "error",
});

const loaded = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(loaded, loaded.exports, createRequire(source));
const { METRICS } = loaded.exports;
const json = JSON.stringify(METRICS);
// 関数や undefined など JSON で欠ける値が混ざったら、黙って落とさず止める
assert.deepStrictEqual(JSON.parse(json), METRICS);

const inputs = Object.keys(metafile.inputs).map((file) => {
  const path = resolve(cwd, file);
  const { mtimeMs, size } = statSync(path);
  return [path, mtimeMs, size];
});

mkdirSync(dirname(output), { recursive: true });
const temporary = `${output}.${process.pid}.tmp`;
writeFileSync(temporary, `${JSON.stringify(inputs)}\n${json}`);
renameSync(temporary, output);
