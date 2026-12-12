import { describe, expect, it } from "vitest";

import { EVIDENCE_SOURCE_CATALOG } from "../theme-catalog/evidence-lenses";
import { THEME_CATALOGS } from "../theme-catalog";

const ROADS_CATALOG = THEME_CATALOGS["roads"];

describe("roads evidence topics", () => {
  it("道路網と維持管理を異なる論点として公式資料へ接続する", () => {
    expect(ROADS_CATALOG.evidenceTopics?.map(({ key }) => key)).toEqual([
      "trunk-road-network-access",
      "road-stock-maintenance",
    ]);

    for (const topic of ROADS_CATALOG.evidenceTopics ?? []) {
      expect(topic.relatedRankingKeys?.length).toBeGreaterThan(0);
      // 2026-12-12 に道路延長の推移の図を外した (カードと同じ事実の重複)。図の参照は任意で、あれば実在すること
      for (const chartKey of topic.relatedChartKeys ?? []) {
        expect(ROADS_CATALOG.charts.map((chart) => chart.componentKey)).toContain(chartKey);
      }
      for (const sourceKey of topic.sourceKeys) {
        const source = EVIDENCE_SOURCE_CATALOG[sourceKey];
        expect(source.publisher).toBe("国土交通省");
        expect(source.sourceUrl).toMatch(/^https:\/\/www\.mlit\.go\.jp\//);
      }
    }
  });

  it("老朽化を道路延長だけで判定しない注意書きを保持する", () => {
    const topic = ROADS_CATALOG.evidenceTopics?.find(
      ({ key }) => key === "road-stock-maintenance",
    );

    expect(topic?.summary).toContain("延長だけで老朽化の程度は判断しません");
  });
});
