import contract from "../../../../data/themes/viewpoints/page-contract.json";

import type { ThemeCatalog } from "./types";

/**
 * テーマのページの契約 (data/themes/viewpoints/page-contract.json) をカタログに当てる。
 * 章・指標カード・図・数値タイルの数だけを数え、ページの高さは描画を測る measure-theme-weight.mjs が見る。
 * 値は見本のテーマ (2026-12-12 の少子高齢化) から決めたもので、ここに数値を書かない。
 */
export type PageContract = typeof contract;
export const THEME_PAGE_CONTRACT: PageContract = contract;

export type PageContractCode =
  | "page-sections"
  | "page-section-groups"
  | "page-section-charts"
  | "page-section-tiles";

export interface PageContractFinding {
  code: PageContractCode;
  themeKey: string;
  sectionKey?: string;
  actual: number;
  max: number;
}

export function checkThemePageContract(
  catalog: Pick<ThemeCatalog, "key" | "sections" | "metricGroups">,
  limits: PageContract["limits"] = THEME_PAGE_CONTRACT.limits,
): PageContractFinding[] {
  const sections = catalog.sections ?? [];
  const groups = new Map((catalog.metricGroups ?? []).map((g) => [g.key, g]));
  const findings: PageContractFinding[] = [];
  const over = (code: PageContractCode, actual: number, max: number, sectionKey?: string) => {
    if (actual > max) findings.push({ code, themeKey: catalog.key, sectionKey, actual, max });
  };

  over("page-sections", sections.length, limits.sections.max);
  for (const section of sections) {
    const sectionGroups = section.metricGroupKeys.flatMap((key) => groups.get(key) ?? []);
    // 表 (view: table) の行は数値タイルではないので数えない
    const tiles = sectionGroups
      .filter((g) => g.view !== "table")
      .reduce((sum, g) => sum + g.rankingKeys.length, 0);
    // 埋め込みの章 (地図・流れの図など) も主役の図 1 枚として数える
    const charts = (section.chartKeys?.length ?? 0) + (section.embeddedSectionKeys?.length ?? 0);
    over("page-section-groups", sectionGroups.length, limits.groupsPerSection.max, section.key);
    over("page-section-charts", charts, limits.chartsPerSection.max, section.key);
    over("page-section-tiles", tiles, limits.tilesPerSection.max, section.key);
  }
  return findings;
}

const LABEL: Record<PageContractCode, string> = {
  "page-sections": "章",
  "page-section-groups": "指標カード",
  "page-section-charts": "図 (埋め込みを含む)",
  "page-section-tiles": "数値タイル",
};

export function formatPageContractFinding(f: PageContractFinding): string {
  const where = f.sectionKey ? `${f.themeKey}/${f.sectionKey}` : f.themeKey;
  return `[${f.code}] ${where}: ${LABEL[f.code]}が ${f.actual} (上限 ${f.max}・data/themes/viewpoints/page-contract.json)`;
}
