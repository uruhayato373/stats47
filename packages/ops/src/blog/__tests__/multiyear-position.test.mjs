import assert from "node:assert/strict";
import test from "node:test";

import { NATIONAL_AREA_CODE, PREF_AREA_CODES } from "../../../../area/mirror/prefectures.cjs";
import { analyzeMultiYear, readOptions } from "../multiyear-position.mjs";

const AREAS = PREF_AREA_CODES.map((code, i) => ({ code, name: `県${i + 1}` }));
const NATIONAL = { areaCode: NATIONAL_AREA_CODE, areaName: "全国", value: 999999 };

/** year → (県の番号 0..46 → 値) */
function rowsOf(years) {
  return Object.entries(years).flatMap(([year, valueOf]) => [
    { ...NATIONAL, yearCode: year },
    ...AREAS.map((a, i) => ({ areaCode: a.code, areaName: a.name, yearCode: year, value: valueOf(i), unit: "円" })),
  ]);
}

const base = (i) => 100 - i; // 県1 が 1 位、県47 が最下位

test("最新年の 1 位が毎年上位なら steady、今年だけなら this-year-only", () => {
  const steady = analyzeMultiYear(rowsOf({ 2021: base, 2022: base, 2023: base, 2024: base, 2025: base }));
  assert.equal(steady.pattern, "steady");
  assert.equal(steady.latest.top[0].area, "県1");
  assert.equal(steady.latest.top[0].top5Years, 5);
  assert.equal(steady.latest.bottom[0].area, "県47");
  assert.equal(steady.distinct.top5, 5);

  const jump = (i) => (i === 40 ? 1000 : base(i));
  const once = analyzeMultiYear(rowsOf({ 2021: base, 2022: base, 2023: base, 2024: base, 2025: jump }));
  assert.equal(once.pattern, "this-year-only");
  assert.equal(once.latest.top[0].area, "県41");
  assert.equal(once.latest.top[0].top5Years, 1);
  assert.equal(once.shifts.up[0].area, "県41");
});

test("全国の行は順位に入れず、年が足りないときはある年数を返す", () => {
  const result = analyzeMultiYear(rowsOf({ 2023: base, 2024: base }));
  assert.equal(result.yearCount, 2);
  assert.deepEqual(result.years, ["2023", "2024"]);
  assert.ok(result.latest.top.every((p) => p.area !== "全国"));
});

test("同じ値の県は同じ順位で、上位 5 に 5 県より多く入る", () => {
  const tie = (i) => (i < 7 ? 50 : 10);
  const result = analyzeMultiYear(rowsOf({ 2025: tie }));
  assert.equal(result.latest.top.length, 7);
  assert.ok(result.latest.top.every((p) => p.rank === 1));
});

test("sum は合計、compound は前年比の掛け合わせ、per は合計どうしの比で期間をまとめる", () => {
  const rows = rowsOf({ 2024: () => 10, 2025: () => 10 });
  assert.equal(analyzeMultiYear(rows, { mode: "sum" }).period.top[0].aggregate, 20);
  assert.equal(analyzeMultiYear(rows, { mode: "compound" }).period.top[0].aggregate, 21);

  // 分母が 2024 年だけ小さい。年ごとの比の平均 (0.55) ではなく 20 / 110
  const per = rowsOf({ 2024: () => 10, 2025: () => 100 });
  const result = analyzeMultiYear(rows, { perRows: per, scale: 1000 });
  assert.equal(result.period.top[0].aggregate, 181.82);
  assert.equal(result.mode, "per");
});

test("分母の無い年は使わない", () => {
  const result = analyzeMultiYear(rowsOf({ 2023: base, 2024: base, 2025: base }), { perRows: rowsOf({ 2023: () => 1, 2024: () => 1 }) });
  assert.deepEqual(result.years, ["2023", "2024"]);
});

test("47 県そろわない年があれば止める", () => {
  const rows = rowsOf({ 2024: base, 2025: base }).filter((r) => !(r.yearCode === "2024" && r.areaName === "県3"));
  assert.throws(() => analyzeMultiYear(rows), /そろわない/);
});

test("不明な引数と値の無い引数は止める", () => {
  assert.throws(() => readOptions(["key", "--year", "5"]));
  assert.throws(() => readOptions(["key", "--years"]));
  assert.deepEqual(readOptions(["key", "--years", "3", "--focus", "青森県,東京都"]), { key: "key", years: 3, focus: ["青森県", "東京都"] });
});
