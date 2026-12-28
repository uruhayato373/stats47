// @vitest-environment node
import MiniSearch from "minisearch";
import { describe, expect, it, vi } from "vitest";

import { lookupMunicipalitiesByStem, lookupSearchAreas } from "../search-areas";
import { MINISEARCH_OPTIONS, searchIndex, STORE_FIELDS } from "../search-core";
import { parseSearchIntent } from "../search-intent";
import { tokenize } from "../tokenize";

import documents from "./fixtures/search-documents.json";

import type { SearchDocument } from "../../types/search.types";

vi.mock("server-only", () => ({}));

/**
 * 固定の検索語 (SITE-SEARCH-PRECISION-01)。本番の索引 (2026-12-25・7,621 件) から関係する 117 件を抜いた索引で、
 * 探している統計が上位 3 件に入ることと、表記が違っても同じ結果になることを守る。
 */
const index = new MiniSearch<SearchDocument>({ ...MINISEARCH_OPTIONS, storeFields: STORE_FIELDS, tokenize });
index.addAll(documents as SearchDocument[]);

const search = (query: string, options?: Parameters<typeof searchIndex>[2]) => searchIndex(index, query, options, lookupSearchAreas);
const top3 = (query: string) => search(query).results.slice(0, 3).map((r) => r.url);

describe("固定の検索語で、探している統計が上位 3 件に入る", () => {
  it("「製造品出荷額 市区町村」は市区町村の総額が 1 位で、1事業所当たりはその次", () => {
    expect(top3("製造品出荷額 市区町村").slice(0, 2)).toEqual([
      "/municipalities/ranking/manufacturing-shipment-amount",
      "/municipalities/ranking/manufacturing-shipment-amount-per-establishment-city",
    ]);
  });

  it("「1事業所当たり」まで打ったときは、1事業所当たりが総額より先", () => {
    expect(top3("製造品出荷額 1事業所当たり")[0]).toBe("/ranking/manufacturing-shipment-amount-per-establishment");
  });

  it("「空き家 市区町村」は上位 3 件とも市区町村の空き家の統計", () => {
    expect(top3("空き家 市区町村")[0]).toBe("/municipalities/ranking/vacant-housing-ratio");
    for (const result of search("空き家 市区町村").results.slice(0, 3)) {
      expect(result.type).toBe("municipality-ranking");
      expect(result.title).toContain("空き家");
    }
  });

  it("「一人暮らし 家賃 東京」は上位 3 件とも家賃を扱い、4 件目までに家賃の統計があり、東京都のページへも進める", () => {
    const response = search("一人暮らし 家賃 東京");
    for (const result of response.results.slice(0, 3)) expect(result.title + result.description).toContain("家賃");
    expect(response.results.slice(0, 4).some((r) => r.type === "ranking" && r.title.includes("家賃"))).toBe(true);
    expect(response.areas?.map((a) => a.code)).toEqual(["13000"]);
  });

  it("探している統計が説明にしか出てこない記事を、題にある結果より上に出さない", () => {
    // 「一人暮らしが肉と車に回す割合は小さい」は、説明に家賃も東京もあるので 3 語すべてに当たる
    expect(search("一人暮らし 家賃 東京").results[0].title).toContain("家賃");
    expect(search("一人暮らし 家賃").results[0].title).toContain("家賃");
  });

  it("「持ち家率」「小学生数」は、統計での呼び名が違っても元の統計が 1 位", () => {
    expect(top3("持ち家率 富山")[0]).toBe("/ranking/home-ownership-rate-kakei");
    expect(top3("小学生数 愛知")[0]).toBe("/ranking/elementary-school-children-count");
  });

  it("「熊本 犯罪」は上位 3 件とも刑法犯の統計で、県名だけに当たる記事を出さない", () => {
    const response = search("熊本 犯罪");
    for (const result of response.results.slice(0, 3)) expect(result.title).toContain("刑法犯認知件数");
    expect(response.results.map((r) => r.url)).not.toContain("/blog/kumamoto-food-culture");
    expect(response.areas?.map((a) => a.name)).toEqual(["熊本県"]);
    // 全県の値を持つランキングを「一部の語だけに一致」と書かない
    expect(response.results[0].matchesAllTerms).toBe(true);
  });
});

describe("表記が違っても同じ上位 3 件になる", () => {
  it.each([
    ["製造品出荷額 市区町村", ["製造品出荷額 市町村", "製造品出荷額市区町村", "製造品出荷額\u3000市区町村別", "工業出荷額 市町村"]],
    ["空き家 市区町村", ["空家 市町村", "空き家 自治体"]],
    ["一人暮らし 家賃 東京", ["ひとり暮らし 家賃 東京", "1人暮らし 家賃 東京都"]],
    ["熊本 犯罪", ["熊本県 犯罪", "犯罪 熊本", "熊本県 犯罪率"]],
  ])("%s", (query, variants) => {
    const expected = top3(query);
    for (const variant of variants) expect(top3(variant), variant).toEqual(expected);
  });
});

describe("検索語の分解と 0 件からの復帰", () => {
  it("1 語だけの「市町村」「熊本」は、題を探している語のまま引く", () => {
    expect(parseSearchIntent("市町村", lookupSearchAreas).words[0].kind).toBe("topic");
    expect(top3("市町村")[0]).toBe("/ranking/municipality-count");
    const kumamoto = search("熊本");
    expect(kumamoto.results.length).toBeGreaterThan(0);
    // 地名だけの検索で、全県の値を持つランキングを全部並べない
    expect(kumamoto.results.every((r) => /熊本/.test(r.title + r.description))).toBe(true);
  });

  it("自治体名は「市」まで打ったときに地域のページへ案内し、同名は県名で分ける", () => {
    expect(search("豊田市").areas).toMatchObject([{ code: "23211", prefectureName: "愛知県" }]);
    expect(search("府中市").areas?.map((a) => a.prefectureName).sort()).toEqual(["広島県", "東京都"]);
    // 「市」だけに当たる無関係の記事を並べない
    expect(search("豊田市").results).toEqual([]);
  });

  it("「豊田」のように「市」を省いた 1 語でも、自治体を引ける", () => {
    expect(lookupMunicipalitiesByStem("豊田").map((a) => a.name)).toContain("豊田市");
    expect(lookupMunicipalitiesByStem("xyz")).toEqual([]);
  });

  it("「豊田市 製造品出荷額」は市の値を持つ市区町村ランキングを先に出す", () => {
    expect(search("豊田市 製造品出荷額").results[0].url).toBe("/municipalities/ranking/manufacturing-shipment-amount");
  });

  it("年は絞り込みに使わず、使わなかったことを返す", () => {
    const response = search("総人口 1950年");
    expect(response.results[0].title).toBe("総人口");
    expect(response.ignoredYear).toBe("1950年");
  });

  it("絞り込みで 0 件になったら、外すと見つかる結果を分けて返す", () => {
    const response = search("製造品出荷額 市区町村", { category: "tourism" });
    expect(response.total).toBe(0);
    expect(response.nearby?.[0].url).toBe("/municipalities/ranking/manufacturing-shipment-amount");
    expect(search("xyzabc")).toMatchObject({ total: 0, nearby: [] });
  });
});
