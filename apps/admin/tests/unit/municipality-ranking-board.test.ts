import { describe, expect, it } from "vitest";

import { buildMunicipalityRows, summarizeMunicipalityRows, type MunicipalityPage } from "@/lib/municipality-ranking-board";

/**
 * 市区町村ランキングの管理画面が守る意図:
 *   - 未公開は、重複として転送したもの (統合済み) とそれ以外を分ける
 *   - 「都道府県版なし」は公開中のうち都道府県ランキングを持たない指標だけを数える
 *   - GSC に記録が無いページは 0 でなく null のまま残し、表示回数の順では後ろに回す
 */
const page = (key: string, published: boolean): MunicipalityPage => ({ key, title: `${key}の市区町村ランキング`, href: `/municipalities/ranking/${key}`, published });

const rows = buildMunicipalityRows({
  pages: [page("a", true), page("b", true), page("c", false), page("d", false)],
  prefecturePublished: new Set(["a"]),
  redirected: new Set(["c"]),
  aiContentKeys: new Set(["b"]),
  trafficOf: (href) => (href.endsWith("/b") ? { clicks: 3, impressions: 40 } : href.endsWith("/a") ? { clicks: 0, impressions: 10 } : undefined),
});

describe("buildMunicipalityRows", () => {
  it("題から「の市区町村ランキング」を外し、表示回数の多い順に並べる (記録なしは後ろ)", () => {
    expect(rows.map((r) => [r.key, r.title])).toEqual([["b", "b"], ["a", "a"], ["c", "c"], ["d", "d"]]);
    expect(rows.find((r) => r.key === "c")?.traffic).toBeNull();
  });

  it("未公開は転送の台帳にあれば統合済み、無ければ未公開", () => {
    expect(rows.map((r) => [r.key, r.status])).toEqual([["b", "published"], ["a", "published"], ["c", "redirected"], ["d", "unpublished"]]);
  });
});

describe("summarizeMunicipalityRows", () => {
  it("公開・未公開・都道府県版なし・クリックあり・解説ありを数える", () => {
    expect(summarizeMunicipalityRows(rows, true)).toEqual({ published: 2, unpublished: 2, municipalityOnly: 1, withClicks: 1, withAiContent: 1 });
    expect(summarizeMunicipalityRows(rows, false).withClicks).toBeNull();
  });
});
