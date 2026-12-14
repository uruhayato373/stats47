// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  extractArticleChartBases,
  resolveArticleSourcesWithFigures,
  resolveArticleSurveyTaxonomy,
} from "./article-survey-taxonomy";

describe("article survey taxonomy", () => {
  it("本文が参照する SVG base を重複排除する", () => {
    expect(extractArticleChartBases("[a](data/x.svg)\n![b](data/x.svg)\n![c](data/y.svg?v=1)"))
      .toEqual(["x", "y"]);
  });

  it("source.json の rankingKey から survey を解決する", async () => {
    const fetcher = vi.fn(async () => ({
      kind: "ranking",
      rankingKey: "grilled-eel-consumption-expenditure",
    }));
    const surveys = await resolveArticleSurveyTaxonomy(
      { slug: "article", content: "![chart](data/chart.svg)" },
      fetcher,
    );
    expect(surveys.map((survey) => survey.id)).toEqual(["kakei-chousa"]);
    expect(fetcher).toHaveBeenCalledWith("app/blog/article/data/chart.source.json");
  });

  it("snapshot surveyIds があれば source を再読しない", async () => {
    const fetcher = vi.fn();
    const surveys = await resolveArticleSurveyTaxonomy(
      { slug: "article", content: "![chart](data/chart.svg)", snapshotSurveyIds: ["census"] },
      fetcher,
    );
    expect(surveys.map((survey) => survey.id)).toEqual(["census"]);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("図ごとの出典を、末尾の出典の行の位置で返す (同じ調査の図は同じ行を指す)", async () => {
    const sources: Record<string, unknown> = {
      "app/blog/article/data/a.source.json": { kind: "ranking", rankingKey: "grilled-eel-consumption-expenditure" },
      "app/blog/article/data/b.source.json": { kind: "manual", displaySources: [{ label: "独自の資料" }] },
      "app/blog/article/data/c.source.json": { kind: "ranking", rankingKey: "grilled-eel-consumption-expenditure" },
    };
    const result = await resolveArticleSourcesWithFigures(
      { slug: "article", content: "![a](data/a.svg)\n![b](data/b.svg)\n![c](data/c.svg)\n![d](data/d.svg)" },
      async (key) => sources[key] ?? null,
    );
    const labelOf = (base: string) => result.figureSources[base]?.map((index) => result.sources[index].label);
    expect(labelOf("b")).toEqual(["独自の資料"]);
    expect(result.figureSources.a).toEqual(result.figureSources.c);
    expect(result.sources[result.figureSources.a[0]].surveyId).toBe("kakei-chousa");
    // 出典を導出できない図 (source.json が無い) は持たない
    expect(result.figureSources.d).toBeUndefined();
  });

  it("図から出典を導出できない記事は、図ごとの出典を作らない", async () => {
    const result = await resolveArticleSourcesWithFigures(
      { slug: "article", content: "![a](data/a.svg)" },
      async () => null,
    );
    expect(result.figureSources).toEqual({});
  });
});
