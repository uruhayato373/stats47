import test from "node:test";
import assert from "node:assert/strict";
import { declaredYears, readTopLevel, validateYearDecisions } from "../year-decisions.mjs";

const ledger = (over = {}) => ({
  excluded: [{ id: "a", kind: "wrong-table", reason: "別の表の値", metrics: { m: [2010] } }], pending: [], ...over });
const metrics = (years, yearExclusions) => new Map([["m", { years, yearExclusions }]]);

test("外した年を指標が載せていなければ通る", () => {
  assert.deepEqual(validateYearDecisions(ledger(), metrics({ years: [2009, 2011] })), []);
});

test("外した年を戻すと、理由つきで止める (列挙でも範囲でも)", () => {
  for (const years of [{ years: [2010] }, { from: 2008, to: 2012 }])
    assert.match(validateYearDecisions(ledger(), metrics(years)).join(), /2010 年を載せている \(別の表の値\)/);
});

test("同じ年の理由を指標と台帳の両方に書かせない", () => {
  assert.match(validateYearDecisions(ledger(), metrics({ years: [2011] }, [{ years: [2010] }])).join(), /片方だけ/);
});

test("無い指標・重複した年・重複した ID・印の無い根拠なしを止める", () => {
  const g = ledger().excluded[0];
  assert.match(validateYearDecisions(ledger(), new Map()).join(), /指標は無い/);
  const twice = validateYearDecisions(ledger({ excluded: [g, g] }), metrics({ years: [2011] })).join();
  assert.match(twice, /ID が重複/);
  assert.match(twice, /両方にある/);
  assert.match(validateYearDecisions(ledger({ excluded: [{ ...g, kind: "reason-not-recorded" }] }), metrics({ years: [2011] })).join(), /recheck/);
  assert.match(validateYearDecisions(ledger({ pending: [{ id: "p", next: "確かめる", metricKeys: ["x"] }] }), metrics({ years: [2011] })).join(), /x という指標は無い/);
});

test("補完の years ではなく最上位の years を読む", () => {
  const json = `export const m = {\n  "key": "m",\n  "supplementalSources": [\n    {\n      "years": [\n        1999\n      ]\n    }\n  ],\n  "years": {\n    "years": [\n      2009,\n      2011\n    ]\n  },\n  "entities": []\n};\n`;
  assert.deepEqual([...declaredYears(readTopLevel(json, "years"))], [2009, 2011]);
  const ts = `export const m = {\n  key: 'm',\n  years: { from: 2009, to: 2010 }, // 注\n};\n`;
  assert.deepEqual([...declaredYears(readTopLevel(ts, "years"))], [2009, 2010]);
  assert.equal(declaredYears(readTopLevel(`x = {\n  years: "all",\n};`, "years")), null);
});
