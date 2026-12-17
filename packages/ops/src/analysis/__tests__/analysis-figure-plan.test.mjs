import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { figureComparisons, planFigureErrors } from "../analysis-figure-plan-core.mjs";

const ROOT = join(import.meta.dirname, "../../../../..");
const m01 = JSON.parse(readFileSync(join(ROOT, "data/content/analyses.json"), "utf8")).analyses.find((a) => a.id === "analysis:M01-factory-size");
// M01 の分析の出力と同じ形 (値は図の数を数えるためだけ)。頑健性は人口の下限を変えた 4 通り
const summary = {
  steps: [{ label: "a", thickness: 1, productivity: 2 }, { label: "b", thickness: 1, productivity: 2 }, { label: "c", thickness: 1, productivity: 2 }],
  wholeShares: { thickness: 1, productivity: 2, overlap: 3 },
  stepRobustness: [1, 2, 3, 4].map((n) => ({ label: `case${n}`, towns: n, thickness: n, productivity: n })),
};
const chart = (rows, over = {}) => ({ rows, category: "label", unit: "％", series: [{ label: "A", field: "thickness" }, { label: "B", field: "productivity" }], ...over });
const bar = (id, rows, over = {}) => ({ id, template: "grouped-bar", chart: chart(rows, over) });

test("M01 の主張 5 件と頑健性は、比較 3 つ (段・全体・頑健性の確認) になる", () => {
  const comparisons = figureComparisons({ analysis: m01, summary });
  assert.deepEqual(comparisons.map((c) => [c.rows, c.claims.length, c.robustness]), [["steps", 4, false], ["wholeShares", 1, false], ["stepRobustness", 0, true]]);
});

test("比較ごとの 3 枚 (頑健性は 1 枚) は通る", () => {
  const comparisons = figureComparisons({ analysis: m01, summary });
  const planned = [{ ...bar("figure:M01-steps", "steps"), supports: ["steps.0.thickness", "steps.2.productivity"] }, bar("figure:M01-whole", "wholeShares"), bar("figure:M01-robust", "stepRobustness")];
  assert.deepEqual(planFigureErrors({ planned, comparisons, summary: { ...summary, wholeShares: [{}, {}, {}].map((_, i) => ({ label: i, thickness: i, productivity: i })) }, analysis: m01 }), []);
});

test("頑健性の各通りを 1 枚ずつにした割り当て (数字 1 つの棒が並ぶ形) は止まる", () => {
  const comparisons = figureComparisons({ analysis: m01, summary });
  const rowsFor = (n) => `robustCase${n}`;
  const many = Array.from({ length: 18 }, (_, i) => bar(`figure:M01-r${i}`, rowsFor(i), { series: [{ label: "A", field: "thickness" }] }));
  const wide = Object.fromEntries(many.map((f) => [f.chart.rows, [{ label: "x", thickness: 1 }]]));
  const errors = planFigureErrors({ planned: many, comparisons, summary: { ...summary, ...wide }, analysis: m01 });
  assert.ok(errors.some((e) => e.startsWith("FIG-TOO-MANY") && e.includes("18")));
  assert.equal(errors.filter((e) => e.startsWith("FIG-SINGLE-VALUE")).length, 18);
});

test("頑健性の確認を同じ行の 2 枚に割ると止まる", () => {
  const comparisons = figureComparisons({ analysis: m01, summary });
  const planned = [bar("figure:M01-r1", "stepRobustness"), bar("figure:M01-r2", "stepRobustness", { series: [{ label: "B", field: "productivity" }] })];
  const errors = planFigureErrors({ planned, comparisons, summary, analysis: m01 });
  assert.ok(errors.some((e) => e.startsWith("FIG-ROBUSTNESS-SPLIT")));
  assert.ok(errors.some((e) => e.startsWith("FIG-SPLIT-ROWS")));
});

test("chart の無い図と、主張に無い supports は止まる", () => {
  const comparisons = figureComparisons({ analysis: m01, summary });
  const errors = planFigureErrors({ planned: [{ id: "figure:M01-n", template: "grouped-bar", supports: ["nothing"] }], comparisons, summary, analysis: m01 });
  assert.ok(errors.some((e) => e.startsWith("FIG-NO-CHART")));
  assert.ok(errors.some((e) => e.startsWith("FIG-UNKNOWN-CLAIM")));
});
