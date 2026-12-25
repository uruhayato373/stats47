// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildSearchResponse, filterLowRelevance, matchesAllQueryTerms, orderByMatchStrength, RELEVANCE_FLOOR_RATIO } from "../search-core";

/**
 * MiniSearch の rawResults 相当のモックデータ
 */
const rawResults = [
  {
    id: "ranking_1",
    title: "人口ランキング",
    description: "都道府県別の総人口",
    type: "ranking" as const,
    url: "/ranking/population",
    category: "人口・世帯",
    categoryKey: "population",
    tags: ["人口", "世帯"],
    publishedAt: "2024-06-15",
    score: 10,
  },
  {
    id: "blog_1",
    title: "経済分析ブログ",
    description: "経済データの分析",
    type: "blog" as const,
    url: "/blog/economy-analysis",
    category: "経済",
    categoryKey: "economy",
    tags: ["経済", "GDP"],
    publishedAt: "2024-01-20",
    score: 8,
  },
  {
    id: "blog_2",
    title: "人口動態レポート",
    description: "人口推移の分析",
    type: "blog" as const,
    url: "/blog/population-trend",
    category: "人口・世帯",
    categoryKey: "population",
    tags: ["人口"],
    publishedAt: "2023-12-01",
    score: 6,
  },
];

describe("buildSearchResponse", () => {
  it("フィルタなしの場合は全結果を返す", () => {
    const result = buildSearchResponse(rawResults, "人口");

    expect(result.results).toHaveLength(3);
    expect(result.total).toBe(3);
    expect(result.query).toBe("人口");
  });

  it("type フィルタで結果を絞り込む", () => {
    const result = buildSearchResponse(rawResults, "人口", { type: "blog" });

    expect(result.results.every((r) => r.type === "blog")).toBe(true);
    expect(result.total).toBe(2);
  });

  it("category フィルタで categoryKey により絞り込む", () => {
    const result = buildSearchResponse(rawResults, "人口", {
      category: "economy",
    });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe("blog_1");
  });

  it("tags フィルタでいずれかのタグに一致する結果を返す", () => {
    const result = buildSearchResponse(rawResults, "人口", {
      tags: ["GDP"],
    });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe("blog_1");
  });

  it("year フィルタで publishedAt の年を絞り込む", () => {
    const result = buildSearchResponse(rawResults, "人口", { year: "2023" });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe("blog_2");
  });

  it("month フィルタで publishedAt の月を絞り込む", () => {
    const result = buildSearchResponse(rawResults, "人口", { month: "1" });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe("blog_1");
  });

  it("limit と offset でページネーションできる", () => {
    const result = buildSearchResponse(rawResults, "人口", {
      limit: 1,
      offset: 1,
    });

    expect(result.results).toHaveLength(1);
    expect(result.results[0].id).toBe("blog_1");
    expect(result.total).toBe(3);
  });

  it("空の rawResults では空の results を返す", () => {
    const result = buildSearchResponse([], "テスト");

    expect(result.results).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.query).toBe("テスト");
  });
});

describe("filterLowRelevance (SITE-SEARCH-PRECISION-01)", () => {
  const hit = (id: string, score: number, queryTerms: string[]) => ({ id, score, queryTerms });

  it("トークンが 1 つの検索は点数が低くても落とさない", () => {
    const results = [hit("a", 100, ["子育て"]), hit("b", 5, ["子育て"])];
    expect(filterLowRelevance(results, "子育て").map((r) => r.id)).toEqual(["a", "b"]);
  });

  it("2 語以上の検索で、探している統計の語を丸ごと含まない結果を落とし、並びは変えない", () => {
    const results = [
      hit("muni-shipment", 743, ["製造", "品", "出荷", "額", "市区", "町村"]),
      hit("shipment", 505, ["製造", "品", "出荷", "額"]),
      hit("pharmacy", 200, ["町村"]),
      hit("muni-only", 180, ["市区", "町村"]),
      hit("product-only", 150, ["品"]),
    ];
    // 「町村」だけ・「品」だけに当たる結果と、単位 (市区町村) だけに当たる別の統計を外す
    expect(filterLowRelevance(results, "製造品出荷額 市区町村").map((r) => r.id)).toEqual([
      "muni-shipment",
      "shipment",
    ]);
  });

  it("最上位の点数の下限より低い結果を落とす", () => {
    const top = 100;
    const results = [hit("top", top, ["空き家", "率"]), hit("low", top * RELEVANCE_FLOOR_RATIO - 1, ["空き家"])];
    expect(filterLowRelevance(results, "空き家率").map((r) => r.id)).toEqual(["top"]);
  });

  it("全部のトークンに当たった結果は点数が低くても残す (説明文だけに当たる関連ページ)", () => {
    const results = [hit("top", 100, ["総", "人口"]), hit("desc-only", 10, ["総", "人口"]), hit("partial", 10, ["人口"])];
    expect(filterLowRelevance(results, "総人口").map((r) => r.id)).toEqual(["top", "desc-only"]);
  });

  it("全角の空白で区切った検索も複数語として扱う", () => {
    const results = [hit("both", 100, ["空き家", "市区", "町村"]), hit("partial", 90, ["町村"])];
    expect(filterLowRelevance(results, "空き家\u3000市区町村").map((r) => r.id)).toEqual(["both"]);
  });

  it("どの結果も全部の語を含まなくても 1 位は残る (0 件にしない)", () => {
    const results = [hit("saitama-crime", 47, ["犯罪"]), hit("kumamoto-food", 40, ["熊本"]), hit("noise", 3, ["犯罪"])];
    // 地域を引かないとき (ここ) は「熊本」も探している語として扱う
    expect(filterLowRelevance(results, "熊本 犯罪").map((r) => r.id)).toEqual(["saitama-crime", "kumamoto-food"]);
  });

  it("英字の語は大文字で打っても、小文字で返る queryTerms と照らして残す", () => {
    const results = [hit("gdp-income", 100, ["gdp", "県民", "所得"]), hit("gdp-only", 10, ["gdp"]), hit("income-only", 90, ["県民", "所得"])];
    expect(filterLowRelevance(results, "GDP 県民所得").map((r) => r.id)).toEqual(["gdp-income", "income-only"]);
    // 全部の語に当たった結果は点数が低くても残る
    expect(filterLowRelevance([hit("top", 100, ["県民", "所得"]), hit("low-all", 5, ["gdp", "県民", "所得"])], "GDP 県民所得").map((r) => r.id)).toEqual(["top", "low-all"]);
  });

  it("buildSearchResponse は絞り込みの後に当て、件数もその後で数える", () => {
    const results = [
      { ...rawResults[0], score: 100, queryTerms: ["人口", "ランキング"] },
      { ...rawResults[2], score: 1, queryTerms: ["人口"] },
    ];
    expect(buildSearchResponse(results, "人口 ランキング").total).toBe(1);
    // 種別で絞ると、その種別の中の最上位が基準になり、ブログの結果は残る
    expect(buildSearchResponse(results, "人口 ランキング", { type: "blog" }).total).toBe(1);
  });

  it("検索語のトークンを全部含むかを結果に付ける (2 語以上の検索ではどの語も丸ごと含むかと同じ)", () => {
    // 「市区町村」は「市区」「町村」に割れる。両方に当たって初めて「市区町村」を含むとみなす
    expect(matchesAllQueryTerms(["製造", "品", "出荷", "額", "市区", "町村"], "製造品出荷額 市区町村")).toBe(true);
    expect(matchesAllQueryTerms(["製造", "品", "出荷", "額", "町村"], "製造品出荷額 市区町村")).toBe(false);
    expect(matchesAllQueryTerms(["gdp", "県民"], "GDP 県民")).toBe(true);
    // トークンが 1 つの検索は一部一致が無いので付けない。1 語でもトークンが 2 つ以上なら付ける (画面で出すかは SearchResults が決める)
    expect(matchesAllQueryTerms(["人口"], "人口")).toBeUndefined();
    expect(matchesAllQueryTerms(["人口"], "総人口")).toBe(false);
    expect(matchesAllQueryTerms(undefined, "総人口")).toBeUndefined();
    const res = buildSearchResponse([
      { ...rawResults[0], score: 100, queryTerms: ["人口", "ランキング"] },
      { ...rawResults[2], score: 90, queryTerms: ["人口"] },
    ], "人口 ランキング");
    expect(res.results.map((r) => r.matchesAllTerms)).toEqual([true, false]);
    expect(buildSearchResponse([{ ...rawResults[0], score: 1, queryTerms: ["人口"] }], "人口").results[0]?.matchesAllTerms).toBeUndefined();
  });
});

describe("orderByMatchStrength (SITE-SEARCH-PRECISION-01)", () => {
  const doc = (title: string, queryTerms: string[]) => ({ title, queryTerms });

  it("題名が検索語と同じ指標を先頭に出し、残りは点数順のまま (「総人口」で割合より総人口のランキング)", () => {
    const ordered = orderByMatchStrength([
      doc("全国総人口に占める人口割合", ["総", "人口"]),
      doc("人口集中地区人口", ["人口"]),
      doc("総人口", ["総", "人口"]),
    ], "総人口");
    expect(ordered.map((r) => r.title)).toEqual(["総人口", "全国総人口に占める人口割合", "人口集中地区人口"]);
  });

  it("2 語以上の検索で、全部の語を含む結果を一部だけの結果より先に出す", () => {
    const ordered = orderByMatchStrength([
      doc("製造品出荷額等", ["製造", "品", "出荷", "額"]),
      doc("製造品出荷額 (市区町村)", ["製造", "品", "出荷", "額", "市区", "町村"]),
    ], "製造品出荷額 市区町村");
    expect(ordered.map((r) => r.title)).toEqual(["製造品出荷額 (市区町村)", "製造品出荷額等"]);
  });

  it("全角・半角と空白の違いでも題名の一致とみなす", () => {
    const ordered = orderByMatchStrength([doc("DID人口密度", ["did", "人口"]), doc("ＤＩＤ 人口", ["did", "人口"])], "did人口");
    expect(ordered.map((r) => r.title)).toEqual(["ＤＩＤ 人口", "DID人口密度"]);
  });

  it("buildSearchResponse も一致の強さの順で返す", () => {
    const res = buildSearchResponse([
      { id: "a", title: "全国総人口に占める人口割合", description: "", type: "ranking", url: "/a", score: 9, queryTerms: ["総", "人口"] },
      { id: "b", title: "総人口", description: "", type: "ranking", url: "/b", score: 8, queryTerms: ["総", "人口"] },
    ], "総人口");
    expect(res.results.map((r) => r.id)).toEqual(["b", "a"]);
  });
});
