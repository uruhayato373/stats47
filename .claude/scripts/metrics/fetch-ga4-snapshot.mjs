/**
 * GA4 週次 snapshot
 *
 * 引数:
 *   YYYY-Www (省略時は今日 JST の ISO 週。未来週は失敗する)
 *
 * 出力先: data/ga4/snapshots/<YYYY-Www>/
 *   - overview/pages/channels/devices/daily.csv … raw ローリング28日 (機会発見 + pollution 監視用)
 *   - pages-clean.csv / theme-navigation.csv + *.meta.json … Japan-only ローリング28日
 *   - survey-navigation.csv … Japan-only の survey→ranking nav_click (ローリング28日)
 *   - internal-transitions.csv / landing-context.csv / event-volume.csv + *.meta.json … Japan-only ローリング28日
 *     (参照元セクション→着地セクションの page_view、着地別 desktop・平日業務時間比率、イベント別発火量)
 *   - overview-clean.csv … Japan-only カレンダー週 (GA4-PIPELINE-02 後方互換系列・history.csv 用)
 *   - daily-clean.csv … Japan-only 日別 14 日 (確定7日 KPI の coverage 判定用)
 *   - summary.json … jpFinalized7d/jpPrevious7d KPI + raw pollution (期間 metadata 付き)
 * 認証: ../../../packages/ops/src/google/google-client.cjs (GOOGLE_SERVICE_ACCOUNT_KEY_JSON env または stats47-*.json)
 * GA4 Property: env GA4_PROPERTY_ID（未設定時は 463218070）
 *
 * 期間契約 (.claude/skills/analytics/search-growth/reference/weekly-cycle-contract.md):
 * - 期間は lib/periods.mjs (SSOT) が week から決定的に導出する。取得遅延 1 日。
 * - KPI は country=Japan の clean slice。raw は pollution 監視専用で KPI へ混ぜない。
 * - 一部 report の失敗は summary.json / limitations に記録して exit 0
 *   (check-period-contract.mjs が後段で検出する)。全滅は exit 1。
 */

import { appendFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  PROJECT_ROOT,
  parseWeekArg,
  isoWeekToDateRange,
  toCsv,
} from "../../../packages/ops/src/metrics/lib/auth.mjs";
import { trafficWatch, trafficSummary } from "../../../packages/ops/src/metrics/traffic-watch.mjs";
import { resolvePeriods } from "../../../packages/ops/src/metrics/periods.mjs";
import { buildGa4Summary, SUMMARY_FILE } from "../../../packages/ops/src/metrics/lib/weekly-summary.mjs";

import {
  buildCleanPagesRequest, buildThemeNavigationRequest, buildThemeReportMetadata,
  CLEAN_PAGE_COLUMNS, THEME_NAV_API_DIMENSIONS, THEME_NAV_COLUMNS,
} from "../../../packages/ops/src/metrics/lib/theme-ga4-reports.mjs";
import {
  aggregateLandingContext, aggregateTransitions, buildEventVolumeRequest, buildInternalTransitionsRequest,
  buildLandingContextRequests, EVENT_VOLUME_COLUMNS, LANDING_CONTEXT_COLUMNS, TRANSITION_COLUMNS,
  MEASUREMENT_REPORTS,
  measurementRow,
} from "../../../packages/ops/src/metrics/lib/journey-ga4-reports.mjs";
import { GA4_PROPERTY_ID } from "../../../packages/types/mirror/site-config.cjs";
import { createGa4DataClient } from "../../../packages/ops/src/google/google-client.cjs";
import { datasetDir } from "../../../config/datasets.mjs";
import { writeCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const DEFAULT_PROPERTY_ID = GA4_PROPERTY_ID;

const JAPAN_FILTER = {
  filter: {
    fieldName: "country",
    stringFilter: { matchType: "EXACT", value: "Japan" },
  },
};

const SURVEY_RANKING_NAV_FILTER = {
  andGroup: {
    expressions: [
      JAPAN_FILTER,
      {
        filter: {
          fieldName: "eventName",
          stringFilter: { matchType: "EXACT", value: "nav_click" },
        },
      },
      {
        filter: {
          fieldName: "customEvent:nav_surface",
          stringFilter: { matchType: "EXACT", value: "survey_ranking" },
        },
      },
    ],
  },
};

const NAV_CLICK_FILTER = {
  andGroup: {
    expressions: [
      JAPAN_FILTER,
      { filter: { fieldName: "eventName", stringFilter: { matchType: "EXACT", value: "nav_click" } } },
    ],
  },
};

function toRow(row, dimNames, metricNames) {
  const r = {};
  dimNames.forEach((n, i) => {
    r[n] = row.dimensionValues?.[i]?.value ?? "";
  });
  metricNames.forEach((n, i) => {
    r[n] = row.metricValues?.[i]?.value ?? "";
  });
  return r;
}

async function runReport(analyticsdata, property, requestBody) {
  const res = await analyticsdata.properties.runReport({ property, requestBody });
  return res.data.rows || [];
}

async function runReportPaged(analyticsdata, property, requestBody) {
  const rows = [];
  const limit = 10000;
  let offset = 0;
  while (true) {
    const res = await analyticsdata.properties.runReport({
      property,
      requestBody: { ...requestBody, limit, offset },
    });
    const batch = res.data.rows || [];
    rows.push(...batch);
    if (batch.length < limit) break;
    offset += limit;
  }
  return rows;
}

/** GA4 date dimension ("20260719") → "2026-07-19" */
function ga4DateToIso(v) {
  const s = String(v);
  return /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : s;
}

async function main() {
  const week = parseWeekArg();
  const analyticsdata = createGa4DataClient();
  const propertyId = process.env.GA4_PROPERTY_ID || DEFAULT_PROPERTY_ID;
  const property = `properties/${propertyId}`;

  // 期間は week から決定的に導出 (SSOT: periods.mjs)。未来週はここで throw する。
  const periods = resolvePeriods({ source: "ga4", week });
  const rollingRange = [{ startDate: periods.rolling28d.periodStart, endDate: periods.rolling28d.periodEnd }];

  const outDir = join(PROJECT_ROOT, datasetDir("ga4.snapshots"), week);
  mkdirSync(outDir, { recursive: true });

  const summaryLines = [];
  const errors = [];

  // ── raw ローリング28日 (機会発見 + pollution 監視) ──

  // overview (raw)
  try {
    const metrics = ["activeUsers", "sessions", "screenPageViews", "averageSessionDuration", "bounceRate", "newUsers"];
    const raw = await runReport(analyticsdata, property, {
      dateRanges: rollingRange,
      metrics: metrics.map((n) => ({ name: n })),
    });
    const rows = raw.map((r) => toRow(r, [], metrics));
    writeFileSync(join(outDir, "overview.csv"), toCsv(rows, metrics));
    summaryLines.push(`overview.csv: ${rows.length} rows`);
  } catch (e) {
    errors.push(`overview: ${e.message}`);
    console.error("[ga4-snapshot] overview failed:", e.message);
  }

  // overview-clean: Japan-only, calendar week (GA4-PIPELINE-02 後方互換系列)
  try {
    const { startDate: weekStart, endDate: weekEnd } = isoWeekToDateRange(week);
    // newUsers は update-history-csv.mjs が history.csv の new_users に使う (欠けると 0 が記録される)
    const metrics = ["activeUsers", "newUsers", "sessions", "engagedSessions", "screenPageViews", "averageSessionDuration", "bounceRate", "engagementRate"];
    const raw = await runReport(analyticsdata, property, {
      dateRanges: [{ startDate: weekStart, endDate: weekEnd }],
      metrics: metrics.map((n) => ({ name: n })),
      dimensionFilter: JAPAN_FILTER,
    });
    const rows = raw.map((r) => toRow(r, [], metrics));
    writeFileSync(join(outDir, "overview-clean.csv"), toCsv(rows, metrics));
    summaryLines.push(`overview-clean.csv: ${rows.length} rows (カレンダー週・末日は未確定のことがある)`);
  } catch (e) {
    errors.push(`overview-clean: ${e.message}`);
    console.error("[ga4-snapshot] overview-clean failed:", e.message);
  }

  // pages (raw)
  try {
    const dims = ["pagePath"];
    const metrics = ["screenPageViews", "activeUsers", "averageSessionDuration", "engagementRate"];
    const raw = await runReportPaged(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: dims.map((n) => ({ name: n })),
      metrics: metrics.map((n) => ({ name: n })),
      orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
    });
    const rows = raw.map((r) => toRow(r, dims, metrics));
    writeCsvParts(join(outDir, "pages.csv"), toCsv(rows, [...dims, ...metrics]));
    summaryLines.push(`pages.csv: ${rows.length} rows`);
  } catch (e) {
    errors.push(`pages: ${e.message}`);
    console.error("[ga4-snapshot] pages failed:", e.message);
  }

  // Japan-only page and navigation slices share the raw report's explicit rolling period.
  // A failed rerun overwrites metadata as failed so an older CSV cannot masquerade as fresh data.
  for (const report of [
    { name: "pages-clean", request: buildCleanPagesRequest(periods.rolling28d),
      columns: CLEAN_PAGE_COLUMNS, map: (row) => toRow(row, ["pagePath"], CLEAN_PAGE_COLUMNS.slice(1)) },
    { name: "theme-navigation", request: buildThemeNavigationRequest(periods.rolling28d),
      columns: THEME_NAV_COLUMNS, map: (row) => {
        const value = toRow(row, THEME_NAV_API_DIMENSIONS, ["eventCount"]);
        return { pagePath: value.pagePath, nav_surface: value["customEvent:nav_surface"], nav_label: value["customEvent:nav_label"], eventCount: value.eventCount };
      } },
  ]) {
    let metadata;
    try {
      const raw = await runReportPaged(analyticsdata, property, report.request);
      const rows = raw.map(report.map);
      writeCsvParts(join(outDir, `${report.name}.csv`), toCsv(rows, report.columns));
      metadata = buildThemeReportMetadata({ period: periods.rolling28d, rowCount: rows.length });
      summaryLines.push(`${report.name}.csv: ${rows.length} rows (Japan-only・rolling28d)`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      metadata = buildThemeReportMetadata({ period: periods.rolling28d, error: message });
      errors.push(`${report.name}: ${message}`);
      console.error(`[ga4-snapshot] ${report.name} failed:`, message);
    }
    writeFileSync(join(outDir, `${report.name}.meta.json`), JSON.stringify(metadata, null, 2) + "\n");
  }

  // nav-click-surfaces: nav_click を導線名 × ラベル別に数える (Japan-only・ローリング28日)。
  // 計測サイクルが「導線名付きクリック ÷ サイト内の移動」と導線名なし (unlabeled) の上位を出す (NAV-CLICK-COVERAGE-01 P4)
  try {
    const apiDims = ["customEvent:nav_surface", "customEvent:nav_label"];
    const metrics = ["eventCount"];
    const raw = await runReportPaged(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: apiDims.map((name) => ({ name })),
      metrics: metrics.map((name) => ({ name })),
      dimensionFilter: NAV_CLICK_FILTER,
      orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
    });
    const rows = raw.map((row) => {
      const value = toRow(row, apiDims, metrics);
      return { nav_surface: value["customEvent:nav_surface"], nav_label: value["customEvent:nav_label"], eventCount: value.eventCount };
    });
    writeFileSync(join(outDir, "nav-click-surfaces.csv"), toCsv(rows, ["nav_surface", "nav_label", "eventCount"]));
    summaryLines.push(`nav-click-surfaces.csv: ${rows.length} rows (Japan-only)`);
  } catch (e) {
    errors.push(`nav-click-surfaces: ${e.message}`);
    console.error("[ga4-snapshot] nav-click-surfaces failed:", e.message);
  }

  // survey-navigation: 調査ハブ → ranking の内部遷移 (Japan-only)
  // nav_surface / nav_label は既存の event-scoped custom dimensions (2026-07-20 登録済み)。
  try {
    const apiDims = ["pagePath", "customEvent:nav_surface", "customEvent:nav_label"];
    const metrics = ["eventCount"];
    const raw = await runReportPaged(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: apiDims.map((name) => ({ name })),
      metrics: metrics.map((name) => ({ name })),
      dimensionFilter: SURVEY_RANKING_NAV_FILTER,
      orderBys: [{ metric: { metricName: "eventCount" }, desc: true }],
    });
    const rows = raw.map((row) => {
      const value = toRow(row, apiDims, metrics);
      return {
        pagePath: value.pagePath,
        nav_surface: value["customEvent:nav_surface"],
        nav_label: value["customEvent:nav_label"],
        eventCount: value.eventCount,
      };
    });
    writeFileSync(
      join(outDir, "survey-navigation.csv"),
      toCsv(rows, ["pagePath", "nav_surface", "nav_label", "eventCount"]),
    );
    summaryLines.push(`survey-navigation.csv: ${rows.length} rows (Japan-only)`);
  } catch (e) {
    errors.push(`survey-navigation: ${e.message}`);
    console.error("[ga4-snapshot] survey-navigation failed:", e.message);
  }

  // Journey slice: nav_click の計装有無に依らない回遊 (referrer) と、着地ページの業務文脈。
  const landingRequests = buildLandingContextRequests(periods.rolling28d);
  for (const report of [
    { name: "internal-transitions", columns: TRANSITION_COLUMNS, fetch: async () => aggregateTransitions(
      (await runReportPaged(analyticsdata, property, buildInternalTransitionsRequest(periods.rolling28d)))
        .map((row) => toRow(row, ["pageReferrer", "pagePath"], ["eventCount"]))) },
    { name: "landing-context", columns: LANDING_CONTEXT_COLUMNS, fetch: async () => aggregateLandingContext({
      base: (await runReportPaged(analyticsdata, property, landingRequests.base))
        .map((row) => toRow(row, ["landingPage"], ["sessions", "engagedSessions", "userEngagementDuration", "screenPageViews"])),
      device: (await runReportPaged(analyticsdata, property, landingRequests.device))
        .map((row) => toRow(row, ["landingPage", "deviceCategory"], ["sessions"])),
      hour: (await runReportPaged(analyticsdata, property, landingRequests.hour))
        .map((row) => toRow(row, ["landingPage", "dayOfWeek", "hour"], ["sessions"])),
    }) },
    { name: "event-volume", columns: EVENT_VOLUME_COLUMNS, fetch: async () =>
      (await runReportPaged(analyticsdata, property, buildEventVolumeRequest(periods.rolling28d)))
        .map((row) => toRow(row, ["eventName"], EVENT_VOLUME_COLUMNS.slice(1))) },
    // GA4-FULL-MEASUREMENT-01 Phase 5: 2026-09-26 登録の dimension / key event を読むスライス
    ...Object.entries(MEASUREMENT_REPORTS).map(([name, report]) => ({
      name,
      columns: report.columns,
      fetch: async () =>
        (await runReportPaged(analyticsdata, property, report.request(periods.rolling28d)))
          .map((row) => measurementRow(toRow(row, report.dims, report.metrics), report)),
    })),
  ]) {
    let metadata;
    try {
      const rows = await report.fetch();
      writeCsvParts(join(outDir, `${report.name}.csv`), toCsv(rows, report.columns));
      metadata = buildThemeReportMetadata({ period: periods.rolling28d, rowCount: rows.length });
      summaryLines.push(`${report.name}.csv: ${rows.length} rows (Japan-only・rolling28d)`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      metadata = buildThemeReportMetadata({ period: periods.rolling28d, error: message });
      errors.push(`${report.name}: ${message}`);
      console.error(`[ga4-snapshot] ${report.name} failed:`, message);
    }
    writeFileSync(join(outDir, `${report.name}.meta.json`), JSON.stringify(metadata, null, 2) + "\n");
  }

  // channels (raw)
  try {
    const dims = ["sessionDefaultChannelGroup"];
    const metrics = ["sessions", "activeUsers", "screenPageViews", "bounceRate"];
    const raw = await runReport(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: dims.map((n) => ({ name: n })),
      metrics: metrics.map((n) => ({ name: n })),
      orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
    });
    const rows = raw.map((r) => toRow(r, dims, metrics));
    writeFileSync(join(outDir, "channels.csv"), toCsv(rows, [...dims, ...metrics]));
    summaryLines.push(`channels.csv: ${rows.length} rows`);
  } catch (e) {
    errors.push(`channels: ${e.message}`);
    console.error("[ga4-snapshot] channels failed:", e.message);
  }

  // devices (raw)
  try {
    const dims = ["deviceCategory"];
    const metrics = ["sessions", "activeUsers", "screenPageViews", "averageSessionDuration"];
    const raw = await runReport(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: dims.map((n) => ({ name: n })),
      metrics: metrics.map((n) => ({ name: n })),
    });
    const rows = raw.map((r) => toRow(r, dims, metrics));
    writeFileSync(join(outDir, "devices.csv"), toCsv(rows, [...dims, ...metrics]));
    summaryLines.push(`devices.csv: ${rows.length} rows`);
  } catch (e) {
    errors.push(`devices: ${e.message}`);
    console.error("[ga4-snapshot] devices failed:", e.message);
  }

  // daily (raw)
  try {
    const dims = ["date"];
    const metrics = ["activeUsers", "sessions", "screenPageViews", "newUsers"];
    const raw = await runReport(analyticsdata, property, {
      dateRanges: rollingRange,
      dimensions: dims.map((n) => ({ name: n })),
      metrics: metrics.map((n) => ({ name: n })),
      orderBys: [{ dimension: { dimensionName: "date" } }],
    });
    const rows = raw.map((r) => toRow(r, dims, metrics));
    writeFileSync(join(outDir, "daily.csv"), toCsv(rows, [...dims, ...metrics]));
    summaryLines.push(`daily.csv: ${rows.length} rows`);
  } catch (e) {
    errors.push(`daily: ${e.message}`);
    console.error("[ga4-snapshot] daily failed:", e.message);
  }

  // ── 確定7日 KPI (Japan-only clean) ──

  const kpiMetrics = ["activeUsers", "sessions", "engagedSessions", "screenPageViews", "engagementRate"];
  const totalsFor = async (period, dimensionFilter) => {
    const raw = await runReport(analyticsdata, property, {
      dateRanges: [{ startDate: period.periodStart, endDate: period.periodEnd }],
      metrics: kpiMetrics.map((n) => ({ name: n })),
      ...(dimensionFilter ? { dimensionFilter } : {}),
    });
    return raw.length ? toRow(raw[0], [], kpiMetrics) : null;
  };

  let finalizedTotals = null;
  let previousTotals = null;
  let rawFinalizedTotals = null;
  let dailyCleanRows = [];
  try {
    finalizedTotals = await totalsFor(periods.finalized7d, JAPAN_FILTER);
    previousTotals = await totalsFor(periods.previous7d, JAPAN_FILTER);
    rawFinalizedTotals = await totalsFor(periods.finalized7d, null);

    // Japan-only 日別 (previous7d 開始〜finalized7d 終了の 14 日) — coverage 判定用
    const dims = ["date"];
    const dailyRaw = await runReport(analyticsdata, property, {
      dateRanges: [{ startDate: periods.previous7d.periodStart, endDate: periods.finalized7d.periodEnd }],
      dimensions: dims.map((n) => ({ name: n })),
      metrics: kpiMetrics.map((n) => ({ name: n })),
      dimensionFilter: JAPAN_FILTER,
      orderBys: [{ dimension: { dimensionName: "date" } }],
    });
    dailyCleanRows = dailyRaw.map((r) => {
      const row = toRow(r, dims, kpiMetrics);
      return { ...row, date: ga4DateToIso(row.date) };
    });
    writeFileSync(join(outDir, "daily-clean.csv"), toCsv(dailyCleanRows, ["date", ...kpiMetrics]));
    summaryLines.push(`daily-clean.csv: ${dailyCleanRows.length} rows (Japan-only)`);
  } catch (e) {
    errors.push(`jp-finalized7d: ${e.message}`);
    console.error("[ga4-snapshot] jp-finalized7d failed:", e.message);
  }

  // 集客診断はKPIの分母に混ぜない。Bing認証が無くても国内入口・海外は記録する。
  const traffic = await trafficWatch({ client: analyticsdata, property, periods, key: process.env.BING_WEBMASTER_API_KEY });
  writeFileSync(join(outDir, "traffic-watch.json"), JSON.stringify(traffic, null, 2) + "\n");
  const comparison = trafficSummary(traffic);
  console.log(comparison);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, comparison + "\n");
  if (comparison.includes("欠測") || traffic.bing.pages?.status !== "ok") {
    console.warn("::warning::流入の比較に欠測あり。traffic-watch.json と Bing の認証・対象期間を確認");
  }

  const summary = buildGa4Summary({
    week,
    finalizedTotals,
    previousTotals,
    dailyCleanRows,
    rawFinalizedTotals,
  });
  if (errors.length > 0) {
    summary.jpFinalized7d.limitations.push(`一部 report 失敗: ${errors.join(" / ")}`);
  }
  writeFileSync(join(outDir, SUMMARY_FILE), JSON.stringify(summary, null, 2) + "\n");
  summaryLines.push(
    `${SUMMARY_FILE}: jpFinalized7d ${summary.jpFinalized7d.periodStart}..${summary.jpFinalized7d.periodEnd} ` +
      `coverage=${summary.jpFinalized7d.coverage.status}`,
  );

  console.log(`[ga4-snapshot] ${week} saved to ${outDir}`);
  console.log(
    `rolling28d(raw): ${periods.rolling28d.periodStart} ~ ${periods.rolling28d.periodEnd} (取得遅延 ${periods.delayDays} 日・anchor=${periods.anchor})`,
  );
  console.log(summaryLines.join("\n"));
  if (summary.wowBlockedReason) {
    console.warn(`[ga4-snapshot] ⚠ ${summary.wowBlockedReason}`);
  }
  if (errors.length > 0) {
    console.warn(`[ga4-snapshot] ${errors.length} report(s) failed (partial results saved — check-period-contract が検出する):`);
    errors.forEach((e) => console.warn(" -", e));
    // 全 report 失敗のみ exit 1 (source 内 failure isolation。partial は summary.json が保持する)
    if (summaryLines.length <= 1) process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error("GA4 snapshot failed:", e.message || e);
  if (e.errors) console.error(e.errors);
  process.exit(1);
});
