// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { AREA_DATABOOK_TEMPLATE } from "@stats47/data-configs";
import { describe, expect, it } from "vitest";

const COMPONENT_DIR = resolve(import.meta.dirname, "..");
const sectionSource = readFileSync(
  resolve(COMPONENT_DIR, "AreaDatabookSection.tsx"),
  "utf8",
);

describe("県データブックの情報密度契約", () => {
  it("主要統計を編集コンテンツより先に表示する", () => {
    const ordered = [...AREA_DATABOOK_TEMPLATE.sections]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((section) => section.sectionKey);

    expect(ordered.slice(0, 3)).toEqual([
      "civic-population",
      "civic-economy",
      "civic-living",
    ]);
    expect(ordered.slice(-3)).toEqual(["symbols", "specialties", "folktales"]);
  });

  it("章をChartPanelで囲まず、複数の半幅チャートだけを2列にする", () => {
    expect(sectionSource).not.toContain("import { ChartPanel }");
    expect(sectionSource).toContain("hasMultipleHalfWidthCharts(section)");
    expect(sectionSource).toContain("col-span-12 @md:col-span-6");
  });

  it("1 指標だけの節を作らない。指標が少ない分野は近い節へ入れる (AREA-PAGE-LAYOUT-01 ②)", () => {
    // 数値のタイルを出さない節 (県のシンボル・特産品) は対象外
    const tileCount = (section: (typeof AREA_DATABOOK_TEMPLATE.sections)[number]) =>
      section.blocks.reduce((sum, block) => {
        const b = block as { metrics?: unknown[]; pairs?: unknown[] };
        return sum + (b.metrics?.length ?? 0) + (b.pairs?.length ?? 0);
      }, 0);
    const thin = AREA_DATABOOK_TEMPLATE.sections
      .filter((section) => section.blocks.some((block) => block.blockType === "ranked-kpi-grid" || block.blockType === "gender-paired-kpi"))
      .filter((section) => tileCount(section) < 2)
      .map((section) => section.title);
    expect(thin).toEqual([]);
  });

  it("節の名前は重ならない。暮らしと安全・防災に同じ犯罪の指標を二重に置かない", () => {
    const titles = AREA_DATABOOK_TEMPLATE.sections.map((section) => section.title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles).not.toContain("安全・くらし");
  });
});
