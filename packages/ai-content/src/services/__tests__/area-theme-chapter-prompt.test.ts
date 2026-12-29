import { describe, expect, it } from "vitest";

import type { AreaThemeChapterFacts, AreaThemeFactMetric, AreaThemeFacts } from "@stats47/ranking";

import {
  AREA_THEME_CHAPTER_METRIC_LIMIT,
  buildAreaThemeChapterPrompt,
  buildAreaThemeCriticPrompt,
  parseAreaThemeChapterOutput,
  parseAreaThemeChapterVerdict,
  selectChapterMetrics,
} from "../prompts/area-theme-commentary-prompt";

function metric(rankingKey: string, rank: number, over: Partial<AreaThemeFactMetric> = {}): AreaThemeFactMetric {
  return {
    rankingKey,
    label: rankingKey,
    yearCode: "2023",
    yearName: "2023年",
    value: "10トン",
    rank,
    areaCount: 47,
    rankOrder: "大きい順",
    earliest: null,
    trend: null,
    ...over,
  };
}
const chapter = (key: string, metrics: AreaThemeFactMetric[]): AreaThemeChapterFacts => ({
  key,
  title: `${key}の問い`,
  description: null,
  metrics,
  definitions: { waste: ["家庭と事業所の合計"] },
});
const facts: AreaThemeFacts = { themeKey: "waste", themeTitle: "ごみ", areaCode: "13000", areaName: "東京都", metrics: [metric("waste", 1)] };

describe("章の解説の prompt", () => {
  it("小さい順の 1 位を「値が小さい方」と書いて渡す (向きの取り違えを防ぐ)", () => {
    const prompt = buildAreaThemeChapterPrompt(facts, [chapter("a", [metric("waste", 1, { rankOrder: "小さい順" })])], "要約");
    expect(prompt).toContain("47都道府県中1位 (小さい順。全国の中では値が小さい方)");
    expect(prompt).toContain("家庭と事業所の合計");
  });

  it("直しの prompt は、対象の章の指摘と前回の文だけを渡す", () => {
    const prompt = buildAreaThemeChapterPrompt(facts, [chapter("a", [metric("waste", 1)])], "要約", {
      previous: [{ key: "a", body: "前の文A" }, { key: "b", body: "前の文B" }],
      problems: { a: ["根拠の無い数「9」"], b: ["別の章の指摘"] },
    });
    expect(prompt).toContain("根拠の無い数「9」");
    expect(prompt).toContain("前の文A");
    expect(prompt).not.toContain("前の文B");
    expect(prompt).not.toContain("別の章の指摘");
  });

  it("指標の多い章は、先頭の指標と順位が端に近い指標を表示順のまま渡す", () => {
    const metrics = Array.from({ length: 20 }, (_, i) => metric(`m${i}`, i === 15 ? 1 : 24));
    const picked = selectChapterMetrics(chapter("a", metrics)).metrics.map((m) => m.rankingKey);
    expect(picked).toHaveLength(AREA_THEME_CHAPTER_METRIC_LIMIT);
    expect(picked[0]).toBe("m0");
    expect(picked).toContain("m15");
  });
});

describe("章の解説の審査", () => {
  const base = { summary: "要約", faq: [] };

  it("章があるときだけ、章の事実と章の MAJOR の基準を審査に渡す", () => {
    const withChapters = buildAreaThemeCriticPrompt(facts, { ...base, chapters: [{ key: "a", body: "章の文" }] }, [chapter("a", [metric("waste", 1)])]);
    expect(withChapters).toContain("章ごとの事実");
    expect(withChapters).toContain("章の文");
    expect(withChapters).toContain("値と順位を並べただけ");
    expect(buildAreaThemeCriticPrompt(facts, base)).not.toContain("章");
  });

  it("MAJOR の付いた章だけを落とす", () => {
    const text = '{"verdict":"REVISE","issues":[{"severity":"MAJOR","chapter":"a","message":"誤り"},{"severity":"MINOR","chapter":"b","message":"軽い"}]}';
    expect(parseAreaThemeChapterVerdict(text, ["a", "b"])).toEqual({ a: ["誤り"] });
  });

  it("どの章か読めない MAJOR と、指摘の無い REVISE は、審査した章をすべて落とす", () => {
    expect(Object.keys(parseAreaThemeChapterVerdict('{"verdict":"REVISE","issues":[{"severity":"MAJOR","message":"誤り"}]}', ["a", "b"]))).toEqual(["a", "b"]);
    expect(Object.keys(parseAreaThemeChapterVerdict('{"verdict":"REVISE","issues":[]}', ["a"]))).toEqual(["a"]);
    expect(parseAreaThemeChapterVerdict('{"verdict":"PASS","issues":[]}', ["a"])).toEqual({});
  });

  it("判定や章の形が読めない出力は例外にする", () => {
    expect(() => parseAreaThemeChapterVerdict('{"issues":[]}', ["a"])).toThrow();
    expect(() => parseAreaThemeChapterOutput('{"chapters":[{"key":"a"}]}')).toThrow();
    expect(parseAreaThemeChapterOutput('```json\n{"chapters":[{"key":"a","body":" 文 "}]}\n```')).toEqual([{ key: "a", body: "文" }]);
  });
});
