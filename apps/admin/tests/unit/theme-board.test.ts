import { describe, expect, it } from "vitest";

import { buildThemeDetail, buildThemeRows, isCandidate, summarizeThemes, type ThemePage, type ThemePortfolio } from "@/lib/theme-board";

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

describe("buildThemeDetail", () => {
  const full: ThemePortfolio = {
    primaryMetricCount: 2,
    secondaryMetricCount: 9,
    contextMetricCount: 14,
    chartCount: 5,
    currentHypothesis: "  県別ページの題名を直す  ",
    nextReviewAt: "2026-12-20",
    metricsAllRoutes28d: {
      routes: [
        { route: "/themes/[themeSlug]", pages: 1, clicks: 7, impressions: 295 },
        { route: "/areas/[areaCode]/[themeSlug]", pages: 37, clicks: 33, impressions: 2175 },
        { route: "/new/route", pages: 0, clicks: 0, impressions: 0 },
      ],
    },
  };

  it("ルートを日本語の名前にして表示回数の多い順に並べ、知らないルートはそのまま出す", () => {
    expect(buildThemeDetail(full).routes).toEqual([
      { label: "県別", pages: 37, clicks: 33, impressions: 2175 },
      { label: "全国版", pages: 1, clicks: 7, impressions: 295 },
      { label: "/new/route", pages: 0, clicks: 0, impressions: 0 },
    ]);
  });

  it("指標とチャートの数・仮説・見直し日を読み、仮説の前後の空白は取る", () => {
    expect(buildThemeDetail(full)).toMatchObject({ primaryMetrics: 2, secondaryMetrics: 9, contextMetrics: 14, charts: 5, hypothesis: "県別ページの題名を直す", nextReviewAt: "2026-12-20" });
  });

  it("記録が無い値は 0 や空文字にせず null のまま残す (画面は「未設定」「—」にする)", () => {
    expect(buildThemeDetail(undefined)).toEqual({ routes: [], primaryMetrics: null, secondaryMetrics: null, contextMetrics: null, charts: null, hypothesis: null, nextReviewAt: null });
    expect(buildThemeDetail({ currentHypothesis: "  ", nextReviewAt: "" }).hypothesis).toBeNull();
    expect(buildThemeDetail({ chartCount: 0 }).charts).toBe(0);
  });

  it("buildThemeRows が各テーマの詳細を持つ", () => {
    expect(rows[0].detail.routes).toEqual([]);
    expect(buildThemeRows(pages, () => full, () => undefined)[0].detail.charts).toBe(5);
  });
});
