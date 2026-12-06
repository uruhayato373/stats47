import assert from "node:assert/strict";
import test from "node:test";

import { fixPrefCountUnit, fixRowPrefCountUnit, prefCounter } from "../lib/pref-count-unit.mjs";

// 東京都と北海道を含む 5 件。平均 46 を上回るのは東京都・秋田県、下回るのは山形県・北海道・青森県
const areas = [
  { areaName: "東京都", value: 90, rank: 1 },
  { areaName: "秋田県", value: 80, rank: 2 },
  { areaName: "山形県", value: 30, rank: 3 },
  { areaName: "北海道", value: 20, rank: 4 },
  { areaName: "青森県", value: 10, rank: 5 },
];

test("数え方は含まれる字を 都・道・府・県 の順に並べる", () => {
  assert.equal(prefCounter([areas[0], areas[1]]), "都県");
  assert.equal(prefCounter(areas.slice(2)), "道県");
  assert.equal(prefCounter([{ areaName: "秋田県" }]), "県");
});

test("上位 N・平均の上下の数え方の字だけを置き換える", () => {
  const cases = [
    ["上位2県の合計が大きい。", "上位2都県の合計が大きい。"],
    ["平均を上回る県は2県、下回る県は3県です。", "平均を上回るのは2都県、下回るのは3道県です。"],
    ["平均を上回る県が2県あります。", "平均を上回るのが2都県あります。"],
    ["平均を上回る都道府県は2県です。", "平均を上回る都道府県は2都県です。"],
    ["平均を上回るのは2県です。", "平均を上回るのは2都県です。"],
    ["3県が平均を下回っています。", "3道県が平均を下回っています。"],
    ["上回るのは5都道府県中2県です。", "上回るのは5都道府県中2都県です。"],
    ["下位3県はいずれも低い。", "下位3道県はいずれも低い。"],
  ];
  for (const [before, after] of cases) assert.equal(fixPrefCountUnit(before, areas).text, after, before);
});

test("県だけの集合・件数の合わない集合・地方の中の数え方・正しい書き方は変えない", () => {
  const unchanged = [
    "上回る都県は2都県です。", // すでに正しい
    "平均を上回る県は4県です。", // 件数が全国の集合と合わない (別の集合の話)
    "東北の上位2県は高い。", // 地方の中の数え方
    "上位10県は対象外です。", // 全体の件数を超える
  ];
  for (const t of unchanged) assert.deepEqual(fixPrefCountUnit(t, areas), { text: t, found: [] }, t);
  const kenOnly = areas.map((a) => ({ ...a, areaName: a.areaName.replace(/[都道]$/, "県") }));
  assert.equal(fixPrefCountUnit("上位2県と下位3県。", kenOnly).found.length, 0);
});

test("JSON 文字列の欄も置き換え、元の row は変えず、置き換え後は JSON として読める", () => {
  const faq = JSON.stringify({ items: [{ question: "平均より高い県は？", answer: "平均を上回るのは2県です。" }] });
  const row = { rankingKey: "x", insights: "上位2県が高い。", faq, regionalAnalysis: null };
  const { row: next, found } = fixRowPrefCountUnit(row, areas);
  assert.equal(next.insights, "上位2都県が高い。");
  assert.equal(JSON.parse(next.faq).items[0].answer, "平均を上回るのは2都県です。");
  assert.equal(row.insights, "上位2県が高い。");
  assert.deepEqual(found.map((f) => f.field), ["insights", "faq"]);
  // 置き換えた結果は判定に二度と当たらない
  assert.equal(fixRowPrefCountUnit(next, areas).found.length, 0);
});
