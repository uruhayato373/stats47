import assert from "node:assert/strict";
import test from "node:test";

import { buildValueContext } from "../../../../ai-content/src/audit/number-audit.mjs";
import { PREFECTURE_COUNT } from "../../../../area/mirror/prefectures.cjs";
import { auditRow } from "../audit-ai-content.mjs";

function rowWithCommentary(count) {
  return {
    rankingKey: "sparse-prefecture-fixture",
    insights: "観測対象の範囲だけを比較し、未収録の地域を全国傾向へ一般化しません。".repeat(4),
    regionalAnalysis: "地域別の収録数を併記し、対象数が異なる集団を同列に扱いません。".repeat(4),
    faq: { items: [{ question: "何を比較しますか", answer: "収録された観測値だけを比較します。" }] },
    prefectureCommentary: {
      items: Array.from({ length: count }, () => ({ commentary: "観測値と順位を示し、未収録の地域を補完しない説明です。".repeat(2) })),
    },
  };
}

test("pref-countは実データの疎なpartition件数と一致すれば警告しない", () => {
  const result = auditRow(rowWithCommentary(11), {
    valueContext: { count: 11, byAreaName: new Map(), allowed: [], min: 0, max: 100, unitMult: 1 },
  });
  assert.equal(result.warns.some((finding) => finding.code === "pref-count"), false);
});

test("pref-countは実データ件数と生成件数が違えば警告する", () => {
  const result = auditRow(rowWithCommentary(10), {
    valueContext: { count: 11, byAreaName: new Map(), allowed: [], min: 0, max: 100, unitMult: 1 },
  });
  assert.equal(result.warns.some((finding) => finding.code === "pref-count"), true);
});

test("生成の指示の側の言葉が本文に出ていれば止める", () => {
  const row = rowWithCommentary(47);
  assert.equal(auditRow(row).blockers.some((f) => f.code === "internal-wording"), false);
  row.insights += "これらの関係は提供データのみからは確認できません。";
  assert.equal(auditRow(row).blockers.some((f) => f.code === "internal-wording"), true);
});

// 県別解説はサイトに表示していないので 2026-12-08 から生成しない。空でも公開を止めない
test("県別解説が無い行は県別解説の検査で止めない", () => {
  const row = rowWithCommentary(0);
  delete row.prefectureCommentary;
  const result = auditRow(row);
  assert.equal(result.blockers.some((f) => /pref/.test(f.code)), false);
});

function rowWithWording(text) {
  const row = rowWithCommentary(47);
  row.prefectureCommentary = {
    items: Array.from({ length: PREFECTURE_COUNT }, () => ({ commentary: text.repeat(2) })),
  };
  return row;
}

const hasWordingBlocker = (result) => result.blockers.some((f) => f.code === "national-average-wording");

test("national-average-wording: 公表値の無い行の「全国平均」は blocker", () => {
  const result = auditRow(rowWithWording("観測値は全国平均を大きく下回る水準で、順位は下位です。"));
  assert.equal(result.ok, false);
  assert.equal(hasWordingBlocker(result), true);
});

test("national-average-wording: 言い換えで崩れる文脈 (指標名の一部) も blocker", () => {
  assert.equal(hasWordingBlocker(auditRow(rowWithWording("全国平均寿命との差が小さい県で、順位は中位です。"))), true);
});

test("national-average-wording: 公表の全国値がある行は許す", () => {
  const result = auditRow(rowWithWording("観測値は全国平均を大きく下回る水準で、順位は下位です。"), {
    hasPublishedNational: true,
  });
  assert.equal(hasWordingBlocker(result), false);
});

test("national-average-wording: valueContext が公表の全国値ありと示せば許す", () => {
  const result = auditRow(rowWithWording("観測値は全国平均を大きく下回る水準で、順位は下位です。"), {
    valueContext: { count: 47, byAreaName: new Map(), allowed: [], min: 0, max: 100, unitMult: 1, hasPublishedNational: true },
  });
  assert.equal(hasWordingBlocker(result), false);
});

test("national-average-wording: 文が公表値だと言っていれば許し、新しい呼び名は検出しない", () => {
  assert.equal(hasWordingBlocker(auditRow(rowWithWording("総務省の公表する全国平均を下回る水準で、順位は下位です。"))), false);
  assert.equal(
    hasWordingBlocker(auditRow(rowWithWording("観測値は47都道府県の単純平均を大きく下回る水準で、順位は下位です。"))),
    false,
  );
});

// 件数の単位 (2026-12-06): 東京都を含む集合を「上位5県」「上回るのは2県」と数えると誤り。
// 地方の中の数え方と、県だけの集合は許す
function ctxWithAreas(extra = {}) {
  const areas = [
    { areaName: "東京都", value: 90, rank: 1 },
    { areaName: "秋田県", value: 80, rank: 2 },
    { areaName: "山形県", value: 30, rank: 3 },
    { areaName: "岩手県", value: 20, rank: 4 },
    { areaName: "青森県", value: 10, rank: 5 },
  ];
  return { count: 5, byAreaName: new Map(), allowed: [], min: 0, max: 100, unitMult: 1, areas, ...extra };
}
const hasCode = (result, code) => result.blockers.some((finding) => finding.code === code);

test("pref-count-unit: 都を含む上位の集合と平均の上下の件数を「県」で数えると blocker", () => {
  const row = rowWithCommentary(5);
  row.insights = "上位2県は高い水準にある。単純平均を上回るのは2県、下回るのは3県である。";
  const result = auditRow(row, { valueContext: ctxWithAreas() });
  assert.equal(hasCode(result, "pref-count-unit"), true);
  assert.match(result.blockers.find((f) => f.code === "pref-count-unit").msg, /2 件/);
});

test("pref-count-unit: 県だけの集合・地方の中の数え方・都道府県と書いた件数は許す", () => {
  const row = rowWithCommentary(5);
  row.insights = "下位3県はいずれも低い。東北の上位2県は高い。単純平均を上回るのは2都道府県である。";
  assert.equal(hasCode(auditRow(row, { valueContext: ctxWithAreas() }), "pref-count-unit"), false);
});

test("stale-year: 解説の年が観測値の最新年より古ければ blocker、同じ年なら通す", () => {
  const row = { ...rowWithCommentary(5), yearCode: "2022" };
  assert.equal(hasCode(auditRow(row, { valueContext: ctxWithAreas({ latestYearCode: "2023" }) }), "stale-year"), true);
  assert.equal(
    hasCode(auditRow({ ...row, yearCode: "2023" }, { valueContext: ctxWithAreas({ latestYearCode: "2023" }) }), "stale-year"),
    false,
  );
  // 照合コンテキストが無いオフライン検査では判定しない (作り直しの列の判定は year-freshness が持つ)
  assert.equal(hasCode(auditRow(row), "stale-year"), false);
});

test("指標名にある括弧は数値の挿入とみなさず、値の括弧書きは止める", () => {
  const ctx = {
    count: 47, byAreaName: new Map(), allowed: [], min: 0, max: 5000, unitMult: 1,
    claims: { title: "小学生（7〜12歳）の交通事故死傷者数", subtitle: "", unit: "人", areas: [], average: 222, max: 1141, min: 23 },
  };
  const has = (text, claims = {}, code = "paren-number") => {
    const row = { ...rowWithCommentary(47), insights: text };
    return auditRow(row, { valueContext: { ...ctx, claims: { ...ctx.claims, ...claims } } }).blockers.some((f) => f.code === code);
  };
  assert.equal(has("小学生（7～12歳）の死傷者数です。"), false);
  assert.equal(has("最も多いのは東京都（1,141人）です。"), true);
  assert.equal(has("小学生（7～12歳）の死傷者数です。", { title: "交通事故死傷者数", subtitle: "小学生：7～12歳" }), false);
  const birth = { title: "9,500g未満の出生率" };
  assert.equal(has("9,500g未満で生まれた子の率です。", birth, "out-of-range-number"), false);
  assert.equal(has("東京都は9,600人です。", birth, "out-of-range-number"), true);
});

test("観測値を渡さない監査 (是正キュー) でも、渡した指標名の括弧は止めない", () => {
  const row = { ...rowWithCommentary(47), insights: "小学生（7～12歳）の死傷者数です。" };
  const has = (options) => auditRow(row, options).blockers.some((f) => f.code === "paren-number");
  assert.equal(has({ names: { title: "交通事故死傷者数", subtitle: "小学生：7～12歳" } }), false);
  assert.equal(has({}), true);
});

test("表示で値を大きくする指標は、文章が表示単位で書いてあるときだけ表示の値で照らす", () => {
  const raw = [834.22, 18.77].map((value, i) => ({ areaName: ["北海道", "香川県"][i], value, rank: i + 1 }));
  const valueContext = {
    ...buildValueContext({ values: raw, unit: "100km2", yearCode: "2024" }),
    display: { unit: "km²", context: buildValueContext({ values: raw.map((v) => ({ ...v, value: v.value * 100 })), unit: "km²", yearCode: "2024" }) },
  };
  const codes = (insights) => auditRow({ rankingKey: "area", insights }, { valueContext }).blockers.map((b) => b.code);
  assert.ok(!codes("1位は83,422km²です。").includes("out-of-range-number"));
  assert.ok(codes("1位は93,422km²です。").includes("out-of-range-number"));
  assert.ok(codes("1位は83,422です。").includes("out-of-range-number"));
});
