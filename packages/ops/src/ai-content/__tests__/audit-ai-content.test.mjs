import assert from "node:assert/strict";
import test from "node:test";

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
