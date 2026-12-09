import { describe, expect, it } from "vitest";

import type { CityDatabookMetric, CityDatabookSnapshot } from "@stats47/ranking";

import { buildCityFaq, CITY_FAQ_ELDERLY_KEY } from "../build-city-faq";

function metric(overrides: Partial<CityDatabookMetric> & Pick<CityDatabookMetric, "rankingKey">): CityDatabookMetric {
  return {
    label: overrides.rankingKey,
    value: 100,
    unit: "人",
    yearCode: "2020",
    yearName: "2020年",
    nationalRank: 100,
    nationalCount: 1741,
    prefectureRank: 3,
    prefectureCount: 35,
    prefectureTies: 1,
    basis: "total",
    ...overrides,
  };
}

/** 高崎市の databook.json (2026-12-09 の公開 R2) の見出しの値 */
function takasaki(overrides: Partial<CityDatabookSnapshot> = {}): CityDatabookSnapshot {
  const metrics: Record<string, CityDatabookMetric> = {
    "total-population": metric({
      rankingKey: "total-population",
      label: "総人口（総数）",
      value: 363477,
      yearCode: "2025",
      yearName: "2025年",
      nationalRank: 63,
      prefectureRank: 1,
    }),
    [CITY_FAQ_ELDERLY_KEY]: metric({
      rankingKey: CITY_FAQ_ELDERLY_KEY,
      label: "65歳以上人口割合",
      value: 28.161,
      unit: "％",
      nationalRank: 1358,
      nationalCount: 1740,
      prefectureRank: 29,
      basis: "rate",
    }),
    "per-taxpayer-taxable-income": metric({
      rankingKey: "per-taxpayer-taxable-income",
      label: "課税対象所得（所得割の納税義務者1人当たり）",
      value: 3891.6,
      unit: "千円",
      yearCode: "2024",
      yearName: "2024年度",
      nationalRank: 165,
      prefectureRank: 1,
      basis: "rate",
    }),
  };
  return {
    schemaVersion: 1,
    areaCode: "10202",
    areaName: "群馬県 高崎市",
    prefectureCode: "10000",
    headlineKeys: ["total-population", CITY_FAQ_ELDERLY_KEY],
    previousPopulation: { value: 372973, yearCode: "2020", yearName: "2020年" },
    sections: [],
    metrics,
    ...overrides,
  };
}

describe("市区町村ページのよくある質問", () => {
  it("人口・県内順位・高齢化率・上位の指標の 4 問を、データブックの値と年で答える", () => {
    const faq = buildCityFaq(takasaki(), "群馬県");
    expect(faq.map((item) => item.question)).toEqual([
      "高崎市の人口は何人ですか？",
      "高崎市の人口は群馬県で何番目に多いですか？",
      "高崎市の高齢化率は何%ですか？",
      "高崎市が県内で上位に入る指標は？",
    ]);
    expect(faq[0]!.answer).toBe("2025年の人口は36.3万人です。2020年の37.3万人から2.5%減りました。");
    expect(faq[1]!.answer).toBe("2025年の人口は、県内35市区町村の中で1位、全国1,741市区町村の中で63位です。");
    expect(faq[2]!.answer).toContain("2020年の65歳以上人口割合は28.2%で、高い方から県内35市区町村の中で29位");
    // 総数の指標は特徴に使わない (率の指標だけ)。高齢化率は県内 29 位なので入らない
    expect(faq[3]!.answer).toBe("人口あたりや割合の指標では、県内で課税対象所得（所得割の納税義務者1人当たり）が1位 (2024年度)です。");
  });

  it("前回の人口が無ければ増減の文を書かない", () => {
    const [population] = buildCityFaq(takasaki({ previousPopulation: null }), "群馬県");
    expect(population!.answer).toBe("2025年の人口は36.3万人です。");
  });

  it("同じ順位を分け合う値・0・欠けている指標の文は作らない", () => {
    const base = takasaki();
    const faq = buildCityFaq(
      {
        ...base,
        metrics: {
          ...base.metrics,
          "total-population": { ...base.metrics["total-population"]!, prefectureTies: 2 },
          [CITY_FAQ_ELDERLY_KEY]: { ...base.metrics[CITY_FAQ_ELDERLY_KEY]!, value: 0 },
          "per-taxpayer-taxable-income": { ...base.metrics["per-taxpayer-taxable-income"]!, prefectureRank: 6 },
        },
      },
      "群馬県",
    );
    expect(faq.map((item) => item.question)).toEqual(["高崎市の人口は何人ですか？"]);
  });

  it("人口の値が無いページは質問を出さない", () => {
    expect(buildCityFaq(takasaki({ headlineKeys: [], metrics: {} }), "群馬県")).toEqual([]);
  });

  it("東京 23 区は「都内」、北海道は「道内」で書く", () => {
    const ward = buildCityFaq(takasaki({ areaName: "東京都 千代田区" }), "東京都");
    expect(ward[0]!.question).toBe("千代田区の人口は何人ですか？");
    expect(ward[1]!.answer).toContain("都内35市区町村の中で1位");
    expect(buildCityFaq(takasaki({ areaName: "北海道 札幌市" }), "北海道")[3]!.question).toBe("札幌市が道内で上位に入る指標は？");
  });
});
