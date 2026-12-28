/**
 * aggregate-theme-metrics.ts — テーマ別 56 日 baseline の決定的集計 (PR-3)
 *
 * GSC / GA4 の週次 snapshot は **各週 last-28d 窓** (fetch-{gsc,ga4}-snapshot.mjs が
 * endDate-27 で取得) のため、単純合算は最大 4 倍の二重計上になる。
 * 56 日 = **非重複 2 窓 (最新週 + その 4 週前)** の合算で構成する。
 *
 * 集計規約 (形の正典: 台帳 themes.portfolio の Schema):
 *   - GSC: clicks/impressions = 2 窓合算, ctr = 合算比, avgPosition = impressions 加重平均
 *   - GA4: pageViews = 2 窓合算 (加算可能)。activeUsers は週横断で加算不能のため
 *     最新窓の値のみ activeUsersLast28d として保存。engagementRate / avgSessionDuration は
 *     pageViews 加重平均 (近似であることをフィールド名で明示)
 *   - 最低標本数未満 (GSC impressions < 200 / GA4 pageViews < 100) は measured-low
 *     として加算可能なカウントのみ保存し、比率・効果判定には使用しない
 *   - データ品質: 7日以内の公開品質監査から latestDataYear / 欠測を参照する
 *
 * Usage:
 *   npx tsx packages/ops/src/themes/aggregate-theme-metrics.ts               # 最新窓で集計・upsert
 *   npx tsx packages/ops/src/themes/aggregate-theme-metrics.ts --weeks 2026-W28,2026-W24
 *
 * 実行後は必ず validate-theme-state.mjs を通すこと。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { THEME_CATALOGS } from "../../../data-configs/src/theme-catalog/index";
import { parse } from "csv-parse/sync";
import { selectThemeWindows, selectLatestThemeWindow, isJapanPageReport, normalizeThemePath, summarizeThemeTraffic, summarizeThemeNavigation } from "./theme-metrics-core.mjs";
import { readThemeQualityState } from "./theme-quality-state.mjs";
import { datasetDir } from "../../../../config/datasets.mjs";
import { themeOfPath } from "../metrics/page-type.mjs";
import { themeStatePath } from "./theme-state-path.mjs";
import { readCsvParts } from "../metrics/lib/csv-parts.cjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "../../../..");
const PORTFOLIO = themeStatePath("themes.portfolio");
const GSC_SNAP = process.env.GSC_SNAPSHOT_DIR || path.join(PROJECT_ROOT, datasetDir("gsc.snapshots"));
const GA4_SNAP = process.env.GA4_SNAPSHOT_DIR || path.join(PROJECT_ROOT, datasetDir("ga4.snapshots"));

const AGE_REVIEW_YEARS = 5; // 公表周期を確認する候補。年齢だけでは未更新と断定しない

// Metadata is authoritative; missing or overlapping windows never become zero traffic.
function readCsv(file: string): Record<string, string>[] {
  return fs.existsSync(file) ? parse(readCsvParts(file), { columns: true, skip_empty_lines: true, bom: true }) : [];
}
function reportWindows(source: string, stem: string) {
  const dir = source === "gsc" ? GSC_SNAP : GA4_SNAP;
  const reports = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((w) => /^\d{4}-W\d{2}$/.test(w)).flatMap((week) => {
    const file = path.join(dir, week, source === "gsc" ? "summary.json" : `${stem}.meta.json`);
    if (!fs.existsSync(file) || !fs.existsSync(path.join(dir, week, `${stem}.csv`))) return [];
    const meta = JSON.parse(readCsvParts(file));
    const period = source === "gsc" ? meta.rolling28d : isJapanPageReport(meta) ? meta : null;
    return period ? [{ week, periodStart: period.periodStart, periodEnd: period.periodEnd, windowDays: period.windowDays }] : [];
  });
  const idx = process.argv.indexOf("--weeks");
  const requested = idx >= 0 ? process.argv[idx + 1]?.split(",") : undefined;
  const latest = selectLatestThemeWindow(reports, requested);
  return { pair: selectThemeWindows(reports, requested), single: latest ? [latest] : null };
}

// ---------- R2 データ品質 ----------
interface KeyQuality { key: string; ok: boolean; latestYear: string | null; latestYearPrefCoverage: number | null }

const qualityFile = themeStatePath("themes.quality");
const audit = fs.existsSync(qualityFile) ? readThemeQualityState(qualityFile) : null;
const recentQuality = audit?.summary?.mode === "structure-and-public-data" && Date.now() - Date.parse(audit.observedAt) < 7 * 86_400_000;
async function fetchKeyQuality(key: string): Promise<KeyQuality> {
  const o = recentQuality ? audit.observations.find((x: { namespace: string; key: string }) => x.namespace === "ranking" && x.key === key) : null;
  const hasError = audit?.findings.some((f: { metricKey?: string; severity: string }) => f.metricKey === key && f.severity === "error");
  return { key, ok: o?.status === "ok" && !hasError, latestYear: o?.latestYear ?? null, latestYearPrefCoverage: o?.latestCoverage ?? null };
}

async function mapPool<T, R>(items: T[], limit: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) { const idx = i++; out[idx] = await fn(items[idx]); }
    }),
  );
  return out;
}

function themeKeys(themeKey: string): string[] {
  const catalog = (THEME_CATALOGS as Record<string, { metrics?: { rankingKey?: string }[] }>)[themeKey];
  if (!catalog) throw new Error(`Inactive theme in portfolio: ${themeKey}`);
  const metrics = catalog.metrics ?? [];
  return [...new Set(metrics.map((m) => m.rankingKey).filter((k): k is string => Boolean(k)))];
}

// ---------- main ----------
async function main() {
  const gscReports = reportWindows("gsc", "pages");
  const ga4Reports = reportWindows("ga4", "pages-clean");
  const navReports = reportWindows("ga4", "theme-navigation");
  const { pair: gscWindows, single: gscWindow28d } = gscReports;
  const { pair: ga4Windows, single: ga4Window28d } = ga4Reports;
  const { pair: navWindows, single: navWindow28d } = navReports;
  const load = (dir: string, stem: string, windows: { week: string }[] | null) => windows?.map((w) => readCsv(path.join(dir, w.week, `${stem}.csv`))) ?? [[], []];
  const gsc = load(GSC_SNAP, "pages", gscWindows);
  const ga4 = load(GA4_SNAP, "pages-clean", ga4Windows);
  const nav = load(GA4_SNAP, "theme-navigation", navWindows);
  const gsc28d = load(GSC_SNAP, "pages", gscWindow28d);
  const ga428d = load(GA4_SNAP, "pages-clean", ga4Window28d);
  const nav28d = load(GA4_SNAP, "theme-navigation", navWindow28d);
  const pf = JSON.parse(fs.readFileSync(PORTFOLIO, "utf8"));
  const rows: string[] = [];
  for (const t of pf.themes) {
    const url = `/themes/${t.themeKey}`;
    const select = (data: Record<string, string>[][], key: string) => data.map((rows) => rows.filter((r) => normalizeThemePath(r[key] ?? "") === url));
    t.metrics.gsc = summarizeThemeTraffic(select(gsc, "page"), "gsc", gscWindows);
    t.metrics.ga4 = summarizeThemeTraffic(select(ga4, "pagePath"), "ga4", ga4Windows);
    const navRows = select(nav, "pagePath");
    t.metrics.internalNav = summarizeThemeNavigation(navRows, navWindows);
    t.metrics28d = {
      gsc: summarizeThemeTraffic(select(gsc28d, "page"), "gsc", gscWindow28d),
      ga4: summarizeThemeTraffic(select(ga428d, "pagePath"), "ga4", ga4Window28d),
      internalNav: summarizeThemeNavigation(select(nav28d, "pagePath"), navWindow28d),
    };
    // 全ルート込み (全国版 + 県別 + 市区町村別)。テーマは /areas/<県>/<テーマ> などでも同じ内容を出し、検索から入るのは
    // 主に県別のページなので、全国版だけの metrics では需要を読めない (2026-11-14。28 日の検索の表示は全国版 2,596 に対し
    // 全ルート 50,274)。metrics / metrics28d は実験の baseline と比べるために全国版のまま残す。
    const selectAll = (data: Record<string, string>[][], key: string) => data.map((rows) => rows.filter((r) => themeOfPath(r[key] ?? "")?.themeSlug === t.themeKey));
    const gscAll28d = selectAll(gsc28d, "page");
    const ga4All28d = selectAll(ga428d, "pagePath");
    const byRoute = new Map<string, { route: string; pages: number; clicks: number; impressions: number; pageViews: number }>();
    const routeRow = (route: string) => byRoute.get(route) ?? byRoute.set(route, { route, pages: 0, clicks: 0, impressions: 0, pageViews: 0 }).get(route)!;
    for (const r of gscAll28d[0] ?? []) { const x = routeRow(themeOfPath(r.page)!.route); x.pages += 1; x.clicks += Number(r.clicks) || 0; x.impressions += Number(r.impressions) || 0; }
    for (const r of ga4All28d[0] ?? []) routeRow(themeOfPath(r.pagePath)!.route).pageViews += Number(r.screenPageViews) || 0;
    // 利用者数はページをまたいで足せないので、複数ページを束ねる全ルートの集計には持たせない
    const noUsers = <T extends object>(m: T): T => { delete (m as { activeUsersLast28d?: unknown }).activeUsersLast28d; return m; };
    t.metricsAllRoutes = {
      gsc: summarizeThemeTraffic(selectAll(gsc, "page"), "gsc", gscWindows),
      ga4: noUsers(summarizeThemeTraffic(selectAll(ga4, "pagePath"), "ga4", ga4Windows)),
    };
    t.metricsAllRoutes28d = {
      gsc: summarizeThemeTraffic(gscAll28d, "gsc", gscWindow28d),
      ga4: noUsers(summarizeThemeTraffic(ga4All28d, "ga4", ga4Window28d)),
      routes: [...byRoute.values()].sort((a, b) => b.impressions - a.impressions),
    };
    t.gscSnapshotRef = gscWindows ? `${datasetDir("gsc.snapshots")}/${gscWindows[0].week}/pages.csv` : null;
    t.ga4SnapshotRef = ga4Windows ? `${datasetDir("ga4.snapshots")}/${ga4Windows[0].week}/pages-clean.csv` : null;

    // ── R2 データ品質 ──
    const keys = themeKeys(t.themeKey);
    const quality = await mapPool(keys, 12, fetchKeyQuality);
    const missing = quality.filter((q) => !q.ok);
    const years = quality.map((q) => q.latestYear).filter(Boolean).sort() as string[];
    const latest = years[years.length - 1] ?? null;
    const coverages = quality.map((q) => q.latestYearPrefCoverage).filter((c): c is number => c !== null);
    t.latestDataYear = latest;
    t.dataQuality = {
      observedAt: audit?.observedAt ?? null,
      keysChecked: recentQuality ? keys.length : 0,
      oldestLatestDataYear: years[0] ?? null,
      ageReviewKeys: quality.filter((q) => q.latestYear && Number(q.latestYear) <= new Date().getFullYear() - AGE_REVIEW_YEARS).map((q) => q.key),
      freshnessStatus: "requires-official-release-check",
      missingKeys: missing.length,
      missingKeyList: missing.slice(0, 10).map((q) => q.key),
      latestYearPrefCoverageMin: coverages.length ? Math.min(...coverages) : null,
    };
    const themeHasError = audit?.findings.some((f: { themeKey?: string; severity: string }) => f.themeKey === t.themeKey && f.severity === "error");
    t.dataQualityStatus = !recentQuality ? "unknown" : missing.length > 0 || themeHasError ? "gaps"
      : latest ? "ok" : "unknown";

    rows.push([
      t.themeKey.padEnd(22),
      `imp ${t.metrics.gsc.impressions ?? "—"}${t.metrics.gsc.status === "measured-low" ? " (low)" : ""}`,
      `全ルート 28d imp ${t.metricsAllRoutes28d.gsc.impressions ?? "—"} click ${t.metricsAllRoutes28d.gsc.clicks ?? "—"} pv ${t.metricsAllRoutes28d.ga4.pageViews ?? "—"}`,
      `pv ${t.metrics.ga4.pageViews ?? "—"}${t.metrics.ga4.status === "measured-low" ? " (low)" : ""}`,
      `年 ${latest ?? "—"}`, t.dataQualityStatus,
      missing.length ? `欠 ${missing.length}/${keys.length}` : "",
    ].join(" | "));
  }

  pf.generatedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(PORTFOLIO, JSON.stringify(pf, null, 2) + "\n");
  console.log("非重複窓・Japan-only GA4を使用。窓や行が無い場合はinsufficient-data。");
  rows.forEach((r) => console.log(r));
  const gscOk = pf.themes.filter((t: { metrics: { gsc: { status: string } } }) => t.metrics.gsc.status === "measured").length;
  const ga4Ok = pf.themes.filter((t: { metrics: { ga4: { status: string } } }) => t.metrics.ga4.status === "measured").length;
  console.log(`\nGSC measured ${gscOk}/${pf.themes.length} / GA4 measured ${ga4Ok}/${pf.themes.length} → ${PORTFOLIO}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
