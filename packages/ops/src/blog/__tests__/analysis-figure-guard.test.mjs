// 図の一括の描き直し (generate-article-charts.ts) が、問いの分析の図を旧形式で上書きしないことを固定する。
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { splitAnalysisFigures } from "../analysis-figure-guard.mjs";

const ANALYSIS_GENERATOR_DIR = "scripts/analysis/";
const TYPED = '<svg width="1080" height="1350" data-image-template="line"></svg>';
const OLD = '<svg width="800" height="400"></svg>';

function split(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "analysis-figure-"));
  try {
    for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), body);
    return splitAnalysisFigures(dir, Object.keys(files).filter((f) => f.endsWith(".json") && !f.endsWith(".source.json")), ANALYSIS_GENERATOR_DIR);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test("分析のスクリプトが描いた図は描き直さない", () => {
  const source = JSON.stringify({ generatedBy: `${ANALYSIS_GENERATOR_DIR}analysis-draft.ts` });
  assert.deepEqual(split({ "a-lines.json": "{}", "a-lines.source.json": source, "b.json": "{}" }), { redraw: ["b.json"], keep: ["a-lines.json"] });
});

test("分析の出力を持つ記事では、型の画像の図だけを守り、旧形式の図は描き直す", () => {
  const files = { "analysis-summary.json": "{}", "a-scatter.json": "{}", "a-scatter.svg": TYPED, "old.json": "{}", "old.svg": OLD };
  assert.deepEqual(split(files), { redraw: ["old.json"], keep: ["a-scatter.json"] });
});

test("普通の記事の型の図と、出典が壊れた図は、これまでどおり描き直す", () => {
  assert.deepEqual(split({ "a.json": "{}", "a.svg": TYPED, "b.json": "{}", "b.source.json": "{" }), { redraw: ["a.json", "b.json"], keep: [] });
});
