import { describe, expect, it } from "vitest";

import { buildThemeRows, isCandidate, summarizeThemes, type ThemePage, type ThemePortfolio } from "@/lib/theme-board";

/**
 * テーマ管理画面が守る意図:
 *   - 一覧表 (portfolio) に無いテーマ・カタログ監査に無いテーマは 0 でなく null (記録なし) のまま残す
 *   - 統合・分割・改名・廃止の候補は人の判断を待つ段階として、現状維持・改善中と分けて数える
 */
const pages: ThemePage[] = ["t1", "t2", "t3", "t4"].map((key) => ({ key, title: key.toUpperCase(), href: `/themes/${key}` }));
const gsc = (clicks: number, impressions: number): ThemePortfolio["metricsAllRoutes28d"] => ({ gsc: { clicks, impressions } });
const portfolio: Record<string, ThemePortfolio> = {
  t1: { lifecycleStatus: "keep", dataQualityStatus: "ok", metricsAllRoutes28d: gsc(40, 2485) },
  t2: { lifecycleStatus: "improve", dataQualityStatus: "gaps", metricsAllRoutes28d: gsc(0, 12) },
  t3: { lifecycleStatus: "split-candidate", metricsAllRoutes28d: {} },
};
const rows = buildThemeRows(pages, (k) => portfolio[k], (k) => (k === "t1" ? { errorCount: 0, warnCount: 3 } : undefined));

describe("buildThemeRows", () => {
  it("一覧表の運用段階・28 日の検索実績・データ品質と、カタログ監査の件数を重ねる", () => {
    expect(rows[0]).toMatchObject({ key: "t1", lifecycle: "keep", clicks: 40, impressions: 2485, dataQuality: "ok", audit: { errorCount: 0, warnCount: 3 } });
  });

  it("記録が無い値は 0 にせず null のまま残す", () => {
    expect(rows[2]).toMatchObject({ clicks: null, impressions: null, dataQuality: null, audit: null });
    expect(rows[3]).toMatchObject({ lifecycle: null, clicks: null });
  });

  it("クリック 0 は記録ありの 0 で、null と区別する", () => {
    expect(rows[1].clicks).toBe(0);
  });
});

describe("summarizeThemes", () => {
  it("テーマ数・現状維持・改善中・候補・クリックがあったテーマを数える", () => {
    expect(summarizeThemes(rows)).toEqual({ total: 4, keep: 1, improve: 1, candidates: 1, withClicks: 1 });
  });

  it("候補は -candidate で終わる段階だけ", () => {
    for (const v of ["merge-candidate", "split-candidate", "rename-candidate", "retire-candidate"]) expect(isCandidate(v)).toBe(true);
    for (const v of ["keep", "improve", "insufficient-data", null]) expect(isCandidate(v)).toBe(false);
  });
});
