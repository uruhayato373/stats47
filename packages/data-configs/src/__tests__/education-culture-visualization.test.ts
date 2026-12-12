import { describe, expect, it } from "vitest";
import { THEME_CATALOGS } from "../theme-catalog";

const EDUCATION_CULTURE_CATALOG = THEME_CATALOGS["education-culture"];


const SCHOOL_KEYS = [
  "elementary-school-count-per-100km2-habitable",
  "junior-high-school-count-per-100km2-habitable",
  "high-school-count-per-100km2-habitable",
];

const CULTURE_KEYS = [
  "library-count-per-million",
  "public-hall-count-per-million",
];

describe("education-culture visualization composition", () => {
  // 2026-12-12: ページの契約 (5 章・1 章 2 カード・1 図) に収めるため章を 5 つに絞り、カードと同じ指標を描く進学の推移の図と
  // 博物館の入館者の構成比を外した。分母の注記は章の説明へ移した
  it("学校密度・進学・図書館と公民館を分母ごとのカードに分ける", () => {
    const groups = new Map((EDUCATION_CULTURE_CATALOG.metricGroups ?? []).map((group) => [group.key, group.rankingKeys]));
    // 学校の密度 (校) と教員1人当たり児童数 (人) は単位 2 種で 1 枚に収まる
    expect(groups.get("schools-1")).toEqual([...SCHOOL_KEYS, "elementary-school-students-per-teacher"]);
    expect(groups.get("higher-education")).toEqual(["in-pref-university-entrance-ratio-by-highschool-origin", "high-school-advancement-rate", "university-count-per-100k"]);
    expect(groups.get("culture-1")).toEqual([...CULTURE_KEYS, "library-books", "library-lending-books"]);
    for (const group of EDUCATION_CULTURE_CATALOG.metricGroups ?? []) {
      expect(group.defaultCheckedKeys.length).toBeGreaterThan(0);
      expect(group.defaultCheckedKeys.length).toBeLessThanOrEqual(3);
      expect(group.rankingKeys).toEqual(expect.arrayContaining(group.defaultCheckedKeys));
    }
  });

  it("指標パネルと重複する独立チャートを持たない", () => {
    const chartKeys = EDUCATION_CULTURE_CATALOG.charts.map((chart) => chart.componentKey);
    expect(chartKeys).not.toContain("theme-edu-school-trend");
    expect(chartKeys).not.toContain("theme-edu-culture-trend");
    expect(chartKeys).not.toContain("theme-edu-higher-education-trend");
  });

  it("県内大学入学割合の分母を章の説明に明記する", () => {
    const section = EDUCATION_CULTURE_CATALOG.sections?.find(({ key }) => key === "higher-education");
    expect(section?.description).toContain("大学入学者が分母");
    expect(section?.description).toContain("高校卒業者全体の大学進学率ではありません");
  });
});
