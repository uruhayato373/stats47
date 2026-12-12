import { describe, expect, it } from "vitest";
import { METRICS_REGISTRY } from "../../registry";
import { buildRecipe } from "../../recipe";
import { THEME_CATALOGS } from "../index";
import contract from "./fixtures/ssds-denominator-contract.json";

// Source formula facts, not unit strings or key suffixes, define the denominator.
// sourceRow and sourcePageSha256 preserve the official SSDS evidence read on verifiedAt.
describe("SSDS denominator labels", () => {
  it.each(contract.metrics)("$key retains its published unit and recipe without a second normalization", (fact) => {
    const config = METRICS_REGISTRY[fact.key];
    expect(config.source.kind).toBe("estat");
    expect(config.source).toMatchObject({ cdCat01: fact.code });
    expect(config.unit).toBe(fact.unit);
    expect(config.calculation?.normalizationOptions ?? []).toEqual([]);
    expect(buildRecipe(config).configHash).toBe(fact.recipeHash);
    if (fact.subtitle) expect(config.subtitle).toBe(fact.subtitle);
    if (fact.requiredLabel) {
      const entries = Object.values(THEME_CATALOGS).flatMap((catalog) => catalog.metrics)
        .filter((metric) => metric.rankingKey === fact.key);
      expect(entries.length).toBeGreaterThan(0);
      for (const metric of entries) expect(metric.shortLabel).toBe(fact.requiredLabel);
    }
  });

  it("does not infer rates from raw source key names or strip legitimate count normalization", () => {
    for (const [key, code] of [
      ["foreign-resident-count", "A1700"],
      ["foreign-resident-count-china", "A1702"],
      ["elementary-school-count", "E2101"],
      ["road-total-length-with-expressway", "H711001"],
    ]) {
      expect(METRICS_REGISTRY[key].source).toMatchObject({ cdCat01: code });
      expect(METRICS_REGISTRY[key].calculation?.normalizationOptions?.length).toBeGreaterThan(0);
    }
  });

  it("keeps absolute road length and area-normalized road length in separate comparison groups", () => {
    const catalog = THEME_CATALOGS.roads;
    // 2026-12-12 から実延長 (km) はカードに出さず全指標に置く。面積当たりのカードに実延長を混ぜないことを固定する
    const density = catalog.metricGroups?.find((group) => group.rankingKeys.includes("road-length-per-km2"));
    expect(density).toBeDefined();
    expect(density?.rankingKeys).not.toContain("road-total-length-with-expressway");
    expect(density?.title).toContain("総面積1km²");
  });

  it("does not show the five-cause composition without its denominator note", () => {
    // 2026-12-12 にページの高さの上限のため主要5死因の円グラフを外した。戻すなら「日本人人口10万人」「5死因の合計を100%」の注記ごと戻す
    const chart = THEME_CATALOGS.healthcare.charts.find((entry) => entry.componentKey === "theme-health-death-causes-donut");
    if (chart) {
      expect(chart.annotation).toContain("日本人人口10万人");
      expect(chart.annotation).toContain("5死因の合計を100%");
    }
    for (const section of THEME_CATALOGS.healthcare.sections ?? []) {
      expect(section.description ?? "").not.toContain("系列は実数です");
    }
  });

  it("distinguishes university entrants from all high-school graduates", () => {
    // 2026-12-12 に推移の図を外し、注記は章の説明へ移した
    const section = THEME_CATALOGS["education-culture"].sections?.find((entry) => entry.key === "higher-education");
    expect(section?.description).toContain("大学入学者が分母");
    expect(section?.description).toContain("高校卒業者全体の大学進学率ではありません");
  });

  it("identifies overnight totals as including foreign guests", () => {
    // 2026-10-08: 総数・外国人の折れ線はカードと重複するので外し、注記は図と一緒に消えないよう章の説明へ移した
    const section = THEME_CATALOGS.tourism.sections?.find((entry) => entry.key === "stays");
    expect(section?.metricGroupKeys).toContain("stays");
    expect(section?.description).toContain("総数には外国人を含み");
    expect(section?.description).toContain("実人数ではありません");
  });
});
