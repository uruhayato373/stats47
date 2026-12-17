// data/metrics/*.ts の provenance.restore が指すスクリプトが実在すること
// (CI-TOOLING-FOLLOWUP-04: 14 本が移動前の .claude/scripts/open-data/ingest-metric.mjs を指したまま残っていた)。
// restore は「値を取り直す手順」の記録で、実在しないパスだと再取得の根拠が辿れない。
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const DIR = path.join(ROOT, "data/metrics");
const RESTORE = /"?restore"?\s*:\s*"((?:[^"\\]|\\.)*)"/g;
// restore の文字列に含まれる repo 内の実行ファイル (node の引数)
const SCRIPT_PATH = /(?:^|\s)((?:\.claude|packages|apps|scripts)\/[^\s"'`、。（）]+\.(?:mjs|cjs|ts|js))/g;

function restoreScripts() {
  const found = [];
  for (const file of readdirSync(DIR).filter((f) => f.endsWith(".ts"))) {
    const text = readFileSync(path.join(DIR, file), "utf8");
    for (const match of text.matchAll(RESTORE)) {
      for (const script of match[1].matchAll(SCRIPT_PATH)) found.push({ file, script: script[1] });
    }
  }
  return found;
}

test("provenance.restore が指すスクリプトは実在する", () => {
  const found = restoreScripts();
  assert.ok(found.length > 100, `走査が少なすぎる (${found.length} 件。検出条件が壊れている)`);
  const missing = found.filter(({ script }) => !existsSync(path.join(ROOT, script)));
  assert.deepEqual(missing, []);
});
