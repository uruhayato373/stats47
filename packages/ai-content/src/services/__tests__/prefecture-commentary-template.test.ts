import { describe, expect, it } from "vitest";

import { fetchPrefectures } from "@stats47/area";
import { buildValueContext } from "../../audit/number-audit.mjs";
import { auditRow } from "@stats47/ops/ai-content/audit-ai-content.mjs";

import {
  applyCommentaryTemplate,
  buildTemplateCommentaries,
  commentaryForCritic,
  selectCommentaryTargets,
  stripTemplateMarkers,
} from "../prefecture-commentary-template";

/**
 * 守る意図 (2026-12-08 オーナー決定): 県別解説は上位・下位の 5 県ずつだけを AI に書かせ、残りは観測値から定型文で作る。
 *   - 定型文は監査の床 (60〜120 字・数字なし・括弧なし・ですます調) を満たし、公開物の監査に blocker を出さない
 *   - 審査には定型文の本文を渡さない (AI が書いていない文を定型化として差し戻させない) が、平均の上下の県数は全県で数える
 */
const prefNames = fetchPrefectures().map((p) => p.prefName);
const rowsFrom = (valueOf: (i: number) => number) =>
  prefNames
    .map((areaName, i) => ({ areaName, value: valueOf(i) }))
    .sort((a, b) => b.value - a.value)
    .map((row, i) => ({ ...row, rank: i + 1 }));

const distributions = {
  linear: rowsFrom((i) => 100 + i * 3),
  skewed: rowsFrom((i) => (i === 12 ? 5000 : 10 + (i % 7) * 2 + i * 0.1)),
  small: rowsFrom((i) => 0.01 + (i % 11) * 0.003),
  signed: rowsFrom((i) => -2 + i * 0.09),
  ties: rowsFrom((i) => Math.floor(i / 4)),
};
const mean = (rows: { value: number }[]) => rows.reduce((s, r) => s + r.value, 0) / rows.length;

describe("selectCommentaryTargets", () => {
  it("47 県なら上位 5 県と下位 5 県だけを AI に書かせる", () => {
    const targets = selectCommentaryTargets(distributions.linear);
    expect(targets).toHaveLength(10);
    expect(targets.slice(0, 5)).toEqual(distributions.linear.slice(0, 5).map((r) => r.areaName));
    expect(targets.slice(-5)).toEqual(distributions.linear.slice(-5).map((r) => r.areaName));
  });

  it("20 県未満の指標は全県を AI が書く", () => {
    expect(selectCommentaryTargets(distributions.linear.slice(0, 15))).toHaveLength(15);
  });
});

describe("buildTemplateCommentaries", () => {
  for (const [name, rows] of Object.entries(distributions)) {
    for (const label of ["全国値", "47都道府県の単純平均"]) {
      it(`${name} / ${label}: 全県が 60〜120 字・数字なし・括弧なし・ですます調`, () => {
        const texts = [...buildTemplateCommentaries(rows, mean(rows), label).values()];
        expect(texts).toHaveLength(47);
        for (const text of texts) {
          const len = text.replace(/\s/g, "").length;
          expect(len, text).toBeGreaterThanOrEqual(60);
          expect(len, text).toBeLessThanOrEqual(120);
          expect(text.replace(label, ""), text).not.toMatch(/[0-9０-９（）()]/);
          expect(text, text).toMatch(/(です|ます)。$/);
        }
      });
    }
  }

  it("地方内の位置は地方別の順位どおり (各地方の最上位の県だけが「最も上位」)", () => {
    const rows = distributions.linear;
    const texts = buildTemplateCommentaries(rows, mean(rows), "全国値");
    const topIn = [...texts.values()].filter((text) => /の中では最も上位/.test(text));
    // 7 地方それぞれに最上位は 1 県
    expect(topIn).toHaveLength(7);
  });
});

describe("applyCommentaryTemplate", () => {
  const rows = distributions.linear;
  const average = mean(rows);
  const label = "47都道府県の単純平均";
  const aiItems = selectCommentaryTargets(rows).map((areaName) => ({
    areaName,
    commentary: `${areaName}は注目の位置にあり、${label}との差が目立つ県です。同じ地方の中でも特徴的な順位にあります。`,
  }));

  it("注目県は AI の文、残りは定型文で、順位順の全件になる", () => {
    const { parsed, templated, missing } = applyCommentaryTemplate({ prefectureCommentary: { items: aiItems } }, rows, average, label);
    const items = (parsed.prefectureCommentary as { items: Array<Record<string, unknown>> }).items;
    expect(items.map((item) => item.areaName)).toEqual(rows.map((r) => r.areaName));
    expect(templated).toBe(37);
    expect(missing).toEqual([]);
    expect(items.filter((item) => item.generatedBy === "template")).toHaveLength(37);
  });

  it("AI が注目県を書き漏らしたら定型文で埋め、漏れた県を返す", () => {
    const { templated, missing } = applyCommentaryTemplate(
      { prefectureCommentary: { items: aiItems.slice(1) } },
      rows,
      average,
      label,
    );
    expect(missing).toEqual([rows[0].areaName]);
    expect(templated).toBe(38);
  });

  it("審査には定型文の本文を渡さず、公開物からは印を外す", () => {
    const { parsed } = applyCommentaryTemplate({ prefectureCommentary: { items: aiItems } }, rows, average, label);
    const forCritic = (commentaryForCritic(parsed).prefectureCommentary as { items: Array<Record<string, unknown>> }).items;
    expect(forCritic).toHaveLength(47);
    expect(forCritic.filter((item) => item.commentary === undefined)).toHaveLength(37);
    const published = (stripTemplateMarkers(parsed).prefectureCommentary as { items: Array<Record<string, unknown>> }).items;
    expect(published.every((item) => item.generatedBy === undefined && typeof item.commentary === "string")).toBe(true);
  });

  it("定型文を含む県別解説は公開物の監査で blocker を出さない", () => {
    for (const sample of Object.values(distributions)) {
      const avg = mean(sample);
      const ai = selectCommentaryTargets(sample).map((areaName) => ({ areaName, commentary: aiItems[0].commentary }));
      const { parsed } = applyCommentaryTemplate({ prefectureCommentary: { items: ai } }, sample, avg, label);
      const items = (stripTemplateMarkers(parsed).prefectureCommentary as { items: Array<Record<string, unknown>> }).items.map(
        (item) => {
          const row = sample.find((r) => r.areaName === item.areaName)!;
          return { ...item, rank: row.rank, value: row.value };
        },
      );
      const { blockers } = auditRow(
        {
          rankingKey: "x",
          insights: null,
          regionalAnalysis: null,
          faq: null,
          prefectureCommentary: JSON.stringify({ items }),
        },
        { valueContext: buildValueContext({ values: sample, unit: "人", yearCode: "2024" }), hasPublishedNational: false },
      ) as { blockers: Array<{ code: string; msg: string }> };
      const commentaryBlockers = blockers.filter((f) => f.msg.includes("prefectureCommentary"));
      expect(commentaryBlockers).toEqual([]);
    }
  });
});
