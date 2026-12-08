/**
 * テーマ管理画面の純関数。テーマの一覧 (ページ索引) に、運用段階・直近 28 日の検索実績・データ品質 (一覧表 themes.portfolio) と
 * カタログ監査の件数を重ねて一覧の行にする。読み取りのみ。
 * 記録が無い値は 0 にせず null のまま残し、画面で「—」にする。テーマと note・ブログ記事の対応は台帳が無いので持たない。
 */

export type ThemePage = { key: string; title: string; href: string; published?: boolean };
/** 一覧表 (data/themes/portfolio.json) の 1 テーマ分のうち、画面が使う項目 */
export type ThemePortfolio = {
  lifecycleStatus?: string;
  reviewStatus?: string;
  dataQualityStatus?: string;
  primaryMetricCount?: number;
  secondaryMetricCount?: number;
  contextMetricCount?: number;
  chartCount?: number;
  currentHypothesis?: string | null;
  nextReviewAt?: string | null;
  metricsAllRoutes28d?: {
    gsc?: { clicks?: number; impressions?: number };
    routes?: Array<{ route: string; pages?: number; clicks?: number; impressions?: number }>;
  };
};
export type ThemeAudit = { errorCount: number; warnCount: number };

export const LIFECYCLE_LABEL: Record<string, string> = {
  keep: "現状維持",
  improve: "改善中",
  "merge-candidate": "統合の候補",
  "split-candidate": "分割の候補",
  "rename-candidate": "改名の候補",
  "retire-candidate": "廃止の候補",
  "insufficient-data": "計測が足りない",
};

/** 候補段階 (統合・分割・改名・廃止) は人の判断を待つ */
export function isCandidate(lifecycle: string | null): boolean {
  return lifecycle !== null && lifecycle.endsWith("-candidate");
}

/** ルートの型 (一覧表の routes[].route) の表示名。知らないルートはそのまま出す */
export const ROUTE_LABEL: Record<string, string> = {
  "/themes/[themeSlug]": "全国版",
  "/areas/[areaCode]/[themeSlug]": "県別",
  "/municipalities/themes/[themeSlug]": "市区町村別 (全国)",
  "/areas/[areaCode]/[themeSlug]/cities": "県内の市区町村一覧",
  "/areas/[areaCode]/cities/[cityCode]/[themeSlug]": "県内の市区町村",
};

export type ThemeRouteTraffic = { label: string; pages: number | null; clicks: number | null; impressions: number | null };

/** テーマの詳細のパネルに出す値。記録が無い項目は null (0 や空にしない) */
export type ThemeDetailData = {
  /** ルート別の直近 28 日の検索実績。表示回数の多い順 */
  routes: ThemeRouteTraffic[];
  primaryMetrics: number | null;
  secondaryMetrics: number | null;
  contextMetrics: number | null;
  charts: number | null;
  /** 一覧表の currentHypothesis。無ければ null */
  hypothesis: string | null;
  nextReviewAt: string | null;
};

const numOrNull = (v: unknown): number | null => (typeof v === "number" ? v : null);

export function buildThemeDetail(pf: ThemePortfolio | undefined): ThemeDetailData {
  const routes = (pf?.metricsAllRoutes28d?.routes ?? []).map((r) => ({
    label: ROUTE_LABEL[r.route] ?? r.route,
    pages: numOrNull(r.pages),
    clicks: numOrNull(r.clicks),
    impressions: numOrNull(r.impressions),
  }));
  routes.sort((a, b) => (b.impressions ?? -1) - (a.impressions ?? -1) || a.label.localeCompare(b.label));
  return {
    routes,
    primaryMetrics: numOrNull(pf?.primaryMetricCount),
    secondaryMetrics: numOrNull(pf?.secondaryMetricCount),
    contextMetrics: numOrNull(pf?.contextMetricCount),
    charts: numOrNull(pf?.chartCount),
    hypothesis: pf?.currentHypothesis?.trim() ? pf.currentHypothesis.trim() : null,
    nextReviewAt: pf?.nextReviewAt || null,
  };
}

export type ThemeRowData = {
  key: string;
  title: string;
  href: string;
  lifecycle: string | null;
  /** 全ルート込みの直近 28 日の GSC。一覧表に記録の無いテーマは null */
  clicks: number | null;
  impressions: number | null;
  dataQuality: string | null;
  /** カタログ監査の件数。監査の対象に無いテーマは null */
  audit: ThemeAudit | null;
  /** 詳細のパネルに出す値 */
  detail: ThemeDetailData;
};

export function buildThemeRows(pages: ThemePage[], portfolioOf: (key: string) => ThemePortfolio | undefined, auditOf: (key: string) => ThemeAudit | undefined): ThemeRowData[] {
  return pages.map((p) => {
    const pf = portfolioOf(p.key);
    const gsc = pf?.metricsAllRoutes28d?.gsc;
    return {
      key: p.key,
      title: p.title,
      href: p.href,
      lifecycle: pf?.lifecycleStatus ?? null,
      clicks: typeof gsc?.clicks === "number" ? gsc.clicks : null,
      impressions: typeof gsc?.impressions === "number" ? gsc.impressions : null,
      dataQuality: pf?.dataQualityStatus ?? null,
      audit: auditOf(p.key) ?? null,
      detail: buildThemeDetail(pf),
    };
  });
}

export type ThemeSummary = {
  total: number;
  /** 現状維持 (keep) */
  keep: number;
  /** 改善中 (improve) */
  improve: number;
  /** 統合・分割・改名・廃止の候補 */
  candidates: number;
  /** 直近 28 日にクリックがあったテーマ */
  withClicks: number;
};

export function summarizeThemes(rows: ThemeRowData[]): ThemeSummary {
  return {
    total: rows.length,
    keep: rows.filter((r) => r.lifecycle === "keep").length,
    improve: rows.filter((r) => r.lifecycle === "improve").length,
    candidates: rows.filter((r) => isCandidate(r.lifecycle)).length,
    withClicks: rows.filter((r) => (r.clicks ?? 0) > 0).length,
  };
}
