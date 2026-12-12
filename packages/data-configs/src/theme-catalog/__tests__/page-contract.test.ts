import { describe, expect, it } from "vitest";

import { THEME_CATALOGS } from "../catalogs";
import { checkThemePageContract, THEME_PAGE_CONTRACT } from "../page-contract";
import beforeRedesign from "./fixtures/aging-society-before-redesign.json";

import type { ThemeCatalog } from "../types";

// 契約の値は 2026-12-12 に作り直した少子高齢化 (オーナー承認の見本) から決めた。
// 見本が契約を満たし、作り直す前の形 (7 章・図 2 枚の章・カード 2 枚の章) が警告になることを固定する
describe("テーマのページの契約", () => {
  it("見本の少子高齢化は契約を満たす", () => {
    expect(THEME_PAGE_CONTRACT.sample.themeKey).toBe("aging-society");
    expect(checkThemePageContract(THEME_CATALOGS["aging-society"])).toEqual([]);
  });

  it("作り直す前の少子高齢化は章の数と章の図の数で警告になる", () => {
    const findings = checkThemePageContract(beforeRedesign as Pick<ThemeCatalog, "key" | "sections" | "metricGroups">);
    expect(findings).toContainEqual({ code: "page-sections", themeKey: "aging-society", actual: 7, max: 5 });
    expect(findings).toContainEqual(
      expect.objectContaining({ code: "page-section-charts", sectionKey: "age-structure", actual: 2 }),
    );
    expect(findings).toContainEqual(
      expect.objectContaining({ code: "page-section-charts", sectionKey: "reading", actual: 2 }),
    );
  });

  it("表 (view: table) の行は数値タイルに数えず、埋め込みの章は図に数える", () => {
    const catalog = {
      key: "t",
      metricGroups: [
        { key: "table", title: "表", rankingKeys: ["a", "b", "c", "d", "e", "f"], defaultCheckedKeys: ["a"], view: "table" as const },
        { key: "tiles", title: "タイル", rankingKeys: ["g", "h"], defaultCheckedKeys: ["g"], view: "tiles" as const },
      ],
      sections: [{ key: "s", title: "問い", metricGroupKeys: ["table", "tiles"], chartKeys: ["c1"], embeddedSectionKeys: ["e1"] }],
    };
    const findings = checkThemePageContract(catalog);
    expect(findings.map((f) => f.code)).toEqual(["page-section-charts"]);
  });
});
