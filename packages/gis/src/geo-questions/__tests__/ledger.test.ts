import { describe, expect, it } from "vitest";

import {
  GEO_QUESTIONS,
  findGeoQuestion,
  isGeoQuestionPublished,
  publishedGeoQuestionPaths,
  publishedSiblingQuestions,
  visibleRelatedLinks,
} from "../ledger";

describe("問いの台帳の読み口 (画面はここから文言と公開の状態を引く)", () => {
  it("公開するのは ic-population の 1 本だけで、ほか 3 本は試作 (noindex・sitemap 外)", () => {
    expect(publishedGeoQuestionPaths()).toEqual(["/geo/ic-population"]);
    expect(GEO_QUESTIONS.filter((q) => !isGeoQuestionPublished(q)).map((q) => q.slug).sort()).toEqual([
      "airport-tourism",
      "ic-manufacturing",
      "shinkansen-population",
    ]);
  });

  it("問いのページ同士の導線は公開中のものだけ: ic-population の「あわせて見る」に試作の問いは出ない", () => {
    const question = findGeoQuestion("ic-population")!;
    expect(question.related.some((item) => item.href === "/geo/ic-manufacturing")).toBe(true);
    expect(visibleRelatedLinks(question).map((item) => item.href)).toEqual(["/geo/history/expressway"]);
  });

  it("同じ系統の公開中の問いは、試作を含めない", () => {
    expect(publishedSiblingQuestions("ic-population")).toEqual([]);
    expect(publishedSiblingQuestions("ic-manufacturing")).toHaveLength(1);
  });

  it("画面の今の文言と台帳が同じ (ic-population)", () => {
    const question = findGeoQuestion("ic-population")!;
    expect(question.question).toBe("高速道路の IC ができた市区町村は、人口が減りにくかったか");
    expect(question.chartTitle).toBe("組ごとの人口の推移 (1980年 = 100)");
  });
});
