import "server-only";

import { readClassifyInputs } from "@stats47/ops/content-types/content-types-io.mjs";
import { buildThemeRows, summarizeThemes, type ThemePage, type ThemeRowData, type ThemeSummary } from "../theme-board";
import { catalogAuditSummary } from "./catalog-audit";
import { projectRoot } from "./project-root";
import { cached, TTL, wrap, type Wrapped } from "./state-io";
import { portfolioByTheme } from "./theme-viewpoints";

export type ThemeBoard = {
  rows: ThemeRowData[];
  summary: ThemeSummary;
  /** 一覧表の GSC の週 (無ければ null) */
  gscWeek: string | null;
  /** カタログ監査の全体の件数 */
  auditTotals: { errors: number; warns: number };
};

/** テーマ管理画面の入力を、ページ索引・一覧表・カタログ監査から読む */
export function themeBoard(): Wrapped<ThemeBoard> {
  return wrap(() =>
    cached("theme-board", TTL.daily, () => {
      const pages = (readClassifyInputs(projectRoot()).pages as Array<ThemePage & { kind: string }>).filter((p) => p.kind === "theme");
      const portfolio = portfolioByTheme();
      const audit = catalogAuditSummary();
      const auditByKey = new Map(audit.themes.map((t) => [t.key, { errorCount: t.errorCount, warnCount: t.warnCount }]));
      const rows = buildThemeRows(pages, (key) => portfolio.byTheme.get(key), (key) => auditByKey.get(key));
      return {
        rows,
        summary: summarizeThemes(rows),
        gscWeek: portfolio.week,
        auditTotals: { errors: audit.totalErrorCount, warns: audit.totalWarnCount },
      };
    }),
  );
}
