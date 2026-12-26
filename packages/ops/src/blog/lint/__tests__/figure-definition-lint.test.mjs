import assert from "node:assert/strict";
import { test } from "node:test";

import { lintFigureDefinition, readMetricDefinition } from "../figure-definition-lint.mjs";

const chart = (json, source = {}) => [{ base: "fig", json: { rankingKey: "k", year: "2024", ...json }, source }];
const define = (yearFormat, supplements = []) => () => ({ yearFormat, supplements });
const kinds = (charts, definitionOf) => lintFigureDefinition(charts, definitionOf).hits.map((h) => h.kind);
const MEDICAL = [{ years: [2024], statsDataId: "0004048426", name: "医療施設調査" }];

test("年の指標を年度と書いた図、年度の指標を年と書いた図を止める", () => {
  assert.deepEqual(kinds(chart({ subtitle: "2024年度" }), define("calendar")), ["year"]);
  assert.deepEqual(kinds(chart({ title: "将来負担比率 2024年" }), define("fiscal")), ["year"]);
  assert.deepEqual(kinds(chart({ subtitle: "2024年" }), define("calendar")), []);
  assert.deepEqual(kinds(chart({ subtitle: "2024年度" }), define("fiscal")), []);
});

test("区切りが未宣言の指標、2つの指標を並べる図は判定しない", () => {
  assert.deepEqual(kinds(chart({ subtitle: "2024年度" }), define(null)), []);
  assert.deepEqual(kinds(chart({ subtitle: "2024年度" }, { rankingKey: "other" }), define("calendar")), []);
  assert.deepEqual(kinds(chart({ subtitle: "2024年度" }), () => null), []);
});

test("別の調査から取った年の図に社会・人口統計体系と書いたら止め、体系から取った年は通す", () => {
  const ssds = { source: "社会・人口統計体系" };
  assert.deepEqual(kinds(chart(ssds), define("calendar", MEDICAL)), ["source"]);
  assert.deepEqual(kinds(chart({ ...ssds, year: "2023" }), define("calendar", MEDICAL)), []);
  assert.deepEqual(kinds(chart({ source: "医療施設調査" }), define("calendar", MEDICAL)), []);
  assert.deepEqual(kinds(chart(ssds), define("calendar", [{ years: [2024], statsDataId: "0000010109", name: "医療" }])), []);
});

test("実際の定義から区切りと年ごとの出どころを読む", () => {
  const dental = readMetricDefinition("dental-clinic-count");
  assert.equal(dental.yearFormat, "calendar");
  assert.deepEqual(dental.supplements, MEDICAL);
  assert.equal(readMetricDefinition("future-burden-ratio").yearFormat, "fiscal");
  assert.equal(readMetricDefinition("no-such-metric"), null);
});

test("計算した図では、分母に使った別の指標の年を誤りにしない", () => {
  const calc = { kind: "calculated" };
  assert.deepEqual(kinds(chart({ year: "2020", subtitle: "2020年度(貸出)÷2021年(人口)" }, calc), define("fiscal")), []);
  assert.deepEqual(kinds(chart({ year: "2020", subtitle: "2020年(貸出)÷2021年(人口)" }, calc), define("fiscal")), ["year"]);
});
