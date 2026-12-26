#!/usr/bin/env node
/**
 * 計測→記録→改善サイクルの週次 state を組み立てる (API を叩かない。入力は git 上の snapshot と監査結果)。
 *
 * Usage:
 *   node .claude/scripts/metrics/build-measurement-cycle.mjs --week 2026-W38 [--admin-audit /tmp/api-latest.json]
 *
 * 出力: data/measurement-cycle/{latest.json,LATEST.md,history.csv}
 * 呼び出し元: refresh-measurement-cycle.sh (fetch-metrics-weekly.yml の土曜 02:00 と、土曜の /weekly-review Phase 0b)。
 *            週次レビューの improvement-triage と generate-weekly-metrics-issue.mjs (週次要約) が読む。
 * --admin-audit は google-admin audit-api の api-latest.json。README の規約で監査 state 自体は commit しないため、
 * CI は /tmp へ退避したものを渡し、ここでは登録済みパラメータ名だけを使う。
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { assertDatasetShape } from "../../../packages/ops/src/datasets/dataset-shape.mjs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { evaluateRules, flatten } from "../../../packages/ops/src/cloudflare/threshold-check.mjs";
import { PROJECT_ROOT, isoWeekToDateRange, toCsv } from "../../../packages/ops/src/metrics/lib/auth.mjs";
import {
  summarizeAdminAuditChanges,
  countOpsImprovements, parseCsv, renderCycleMarkdown, summarizeCloudflare, summarizeDimensionGaps, summarizeEngine,
  summarizeDataQuality, summarizeJourney, summarizeKpiTree, summarizePaidPurchases, summarizeNavCoverage, summarizeOverdue, summarizePsi, summarizeSns, summarizeWorkContext,
} from "../../../packages/ops/src/metrics/lib/measurement-cycle.mjs";
import { judgeability } from "../../../packages/ops/src/metrics/lib/gsc-improvements-adapter.mjs";
import { parseDimensionLedger } from "../../../packages/ops/src/google/dimension-ledger.mjs";
import { parseBacklog } from "../../../packages/ops/src/effect-verdict/scan-pending-improvements.mjs";
import { summarizeWeeklyRevenue } from "../../../packages/ops/src/metrics/weekly-revenue.mjs";
import { datasetDir, datasetPath } from "../../../config/datasets.mjs";
import { readCsvParts } from "../../../packages/ops/src/metrics/lib/csv-parts.cjs";

const strategyLanes = createRequire(import.meta.url)("../../../packages/ops/src/management/strategy-lanes.cjs");

const AUTHENTICATED_LATEST = `${datasetDir("revenue.authenticated")}/latest.json`;
const ACTIVE_STATUSES = new Set(["pending", "in-progress", "effect/pending"]);
const HISTORY_COLUMNS = [
  "week", "periodStart", "periodEnd", "blogToRankingRate", "themesToRankingRate",
  "workContextPages", "absentParams", "breakdownReadyEvents", "overdueImprovements", "gscJudgeable", "gscActive",
  "searchClicks28d", "workContextSessions", "activeImprovements", "kpiUnlinked", "measurementFreshOk", "dataQualityPassRate",
];

/**
 * KPI ツリー (事業計画 catalog の写し) と、施策・今月の重点レーンの配線を読む。
 * 施策の [kpi:] と重点領域の KPI 列の解釈は strategy-lanes.cjs (docs:check DG079/DG080) と共有する。
 */
function readKpiInputs() {
  const read = (rel) => (existsSync(join(PROJECT_ROOT, rel)) ? readFileSync(join(PROJECT_ROOT, rel), "utf8") : "");
  const { lanes } = strategyLanes.readLanes(PROJECT_ROOT);
  const focusLanes = new Set(strategyLanes.parseFocusLanes(read(".claude/todo/monthly.md")) ?? []);
  return {
    nodes: strategyLanes.readKpiNodes(PROJECT_ROOT),
    improvementRows: strategyLanes.parseImprovementRows(read(".claude/todo/improvements.md")),
    focusKpis: [...new Set(lanes.filter((l) => focusLanes.has(l.name)).flatMap((l) => l.kpis))],
    maxActive: strategyLanes.MAX_ACTIVE_IMPROVEMENTS,
  };
}

/** GA4 プロパティ設定の監査結果を週次 state 用の 1 行に要約する (key events・拡張計測の警告・BigQuery link)。 */
function summarizeGa4Settings(settings) {
  if (!settings) return { status: "missing", detail: "audit に settings が無い" };
  const ke = settings.keyEvents;
  const em = settings.enhancedMeasurement;
  const bq = settings.bigQueryLinks;
  const warnings = [...(em?.warnings ?? [])];
  if (bq?.status === "ok" && bq.linkCount === 0) warnings.push("bigquery-not-linked");
  const parts = [
    `keyEvents=${ke?.status === "ok" ? ke.eventNames.join("|") || "none" : ke?.status ?? "-"}`,
    `bigQueryLinks=${bq?.status === "ok" ? bq.linkCount : bq?.status ?? "-"}`,
    `warnings=${warnings.join("|") || "none"}`,
  ];
  return { status: warnings.length ? "warning" : "ok", detail: parts.join(" "), warnings };
}

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function readSlice(dir, name) {
  const csvPath = join(dir, `${name}.csv`);
  const metaPath = join(dir, `${name}.meta.json`);
  if (!existsSync(csvPath)) return { status: "missing", rows: null };
  const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, "utf8")) : null;
  if (meta && meta.status !== "ok") return { status: meta.status, detail: meta.error, rows: null, meta };
  return { status: "ok", rows: parseCsv(readCsvParts(csvPath)), meta };
}

const readCsvIfExists = (path) => (existsSync(path) ? parseCsv(readCsvParts(path)) : null);
const readJsonIfExists = (rel) => (existsSync(join(PROJECT_ROOT, rel)) ? JSON.parse(readFileSync(join(PROJECT_ROOT, rel), "utf8")) : null);
/** 販売中と分かっている商品数 (KDP の S1 + 試行分。全体ではなく下限)。週次 Issue の NSM 節と同じ読み方 */
const liveProductCountOf = (kdp) =>
  Number.isInteger(kdp?.portfolio?.s1Live) && Number.isInteger(kdp?.portfolio?.pilotLive) ? kdp.portfolio.s1Live + kdp.portfolio.pilotLive : null;

/**
 * 運用系 (PSI / Cloudflare / SNS)。判定ロジックは各 source の既存実装を使い、ここで閾値を持たない:
 * PSI は日次 digest が history.csv に書いた violations_*、Cloudflare は threshold-check.mjs の evaluateRules、
 * SNS は sns-weekly-report.mjs と同じ sns-metrics-store.readByRange。
 */
function buildOperations(week, asOf, pending) {
  const psiRows = readCsvIfExists(join(PROJECT_ROOT, datasetPath("psi.history")));
  const cfDir = join(PROJECT_ROOT, datasetDir("cloudflare.cost-snapshots"));
  const cfRows = readCsvIfExists(join(cfDir, "history.csv"));
  const rules = JSON.parse(readFileSync(join(PROJECT_ROOT, ".claude/config/budgets/cloudflare-cost-improvement/budgets-daily.json"), "utf8")).rules;
  const snapshotsDir = join(cfDir, "snapshots");
  const evaluated = existsSync(snapshotsDir)
    ? readdirSync(snapshotsDir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).map((f) => {
      const snapshot = JSON.parse(readFileSync(join(snapshotsDir, f), "utf8"));
      const metrics = flatten(snapshot);
      return {
        date: f.slice(0, 10),
        violations: evaluateRules(metrics, rules).violations,
        cpuMs: metrics.workers_cpu_ms,
        topRoutes: snapshot.routeCpu?.status === "ok" ? snapshot.routeCpu.routes.slice(0, 3) : undefined,
      };
    })
    : [];
  const { startDate, endDate } = isoWeekToDateRange(week);
  const snsStore = createRequire(import.meta.url)("../../../packages/ops/src/sns/sns-metrics-store.cjs");
  return {
    psi: psiRows ? summarizePsi(psiRows, asOf) : null,
    cloudflare: cfRows ? summarizeCloudflare(cfRows, evaluated, asOf) : null,
    sns: summarizeSns(snsStore.readByRange(startDate, endDate)),
    improvements: countOpsImprovements(pending),
  };
}

/** 対象週より前で最も新しい GA4 Admin の監査の記録 (refresh-measurement-cycle.sh が週ごとに残す) */
function readPreviousAdminAudit(week) {
  const dir = join(PROJECT_ROOT, datasetDir("ga4.admin-audits"));
  if (!existsSync(dir)) return { previous: null, previousWeek: null };
  const previousWeek = readdirSync(dir)
    .filter((f) => /^\d{4}-W\d{2}\.json$/.test(f))
    .map((f) => f.replace(".json", ""))
    .filter((w) => w < week)
    .sort()
    .at(-1);
  if (!previousWeek) return { previous: null, previousWeek: null };
  return { previous: JSON.parse(readFileSync(join(dir, `${previousWeek}.json`), "utf8")), previousWeek };
}


/** 収益の明細 (data/revenue/daily の全ファイル)。まだ 1 件も無ければ空 */
function readDailyRevenue() {
  const dir = join(PROJECT_ROOT, datasetDir("revenue.daily"));
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(dir, f), "utf-8")));
}
function main() {
  const week = arg("--week");
  if (!/^\d{4}-W\d{2}$/.test(week ?? "")) throw new Error("--week YYYY-Www が必要");
  const asOf = isoWeekToDateRange(week).endDate;
  const snapshotDir = join(PROJECT_ROOT, datasetDir("ga4.snapshots"), week);
  const outDir = join(PROJECT_ROOT, datasetDir("business.measurement-cycle"));

  const transitions = readSlice(snapshotDir, "internal-transitions");
  const landing = readSlice(snapshotDir, "landing-context");
  const events = readSlice(snapshotDir, "event-volume");
  // NavClickTracker (2026-09-26) のデプロイ前の週は nav-click-surfaces.csv が無い。無ければ節を出さない
  const navClicksPath = join(snapshotDir, "nav-click-surfaces.csv");
  const navClicks = existsSync(navClicksPath) ? parseCsv(readCsvParts(navClicksPath)) : null;
  const pagesCleanPath = join(snapshotDir, "pages-clean.csv");
  const pagesClean = existsSync(pagesCleanPath) ? parseCsv(readCsvParts(pagesCleanPath)) : null;

  const auditPath = arg("--admin-audit");
  let registeredParams = null;
  let adminStatus = { status: "not-run", detail: "--admin-audit 未指定" };
  let settingsStatus = { status: "not-run", detail: "--admin-audit 未指定" };
  let adminAudit = null;
  if (auditPath) {
    if (!existsSync(auditPath)) adminStatus = { status: "missing", detail: auditPath };
    else {
      const auditRecord = JSON.parse(readFileSync(auditPath, "utf8"));
      const audit = auditRecord.audit;
      adminAudit = summarizeAdminAuditChanges({ current: auditRecord, ...readPreviousAdminAudit(week) });
      settingsStatus = summarizeGa4Settings(audit?.settings);
      const cd = audit?.customDimensions;
      if (cd?.status === "ok" && Array.isArray(cd.params)) {
        registeredParams = cd.params;
        adminStatus = { status: "ok", detail: `登録済み ${cd.count} 件` };
      } else adminStatus = { status: cd?.status ?? "unreadable", detail: "customDimensions を読めない" };
    }
  }

  const ledgerEntries = parseDimensionLedger(readFileSync(join(PROJECT_ROOT, ".claude/rules/analytics-event-standards.md"), "utf8"));
  const pending = parseBacklog(join(PROJECT_ROOT, ".claude/todo/improvements.md"), new Date(`${asOf}T00:00:00Z`))
    .filter((e) => ACTIVE_STATUSES.has(e.status));
  const verdictsPath = join(PROJECT_ROOT, datasetDir("effect.verdicts"), `verdicts-${week}.json`);
  const verdicts = existsSync(verdictsPath) ? JSON.parse(readFileSync(verdictsPath, "utf8")) : null;
  const gscRows = pending.filter((e) => /gsc/i.test(e.target_metric ?? "")).map(judgeability);

  const historyPath = join(outDir, "history.csv");
  const history = existsSync(historyPath) ? parseCsv(readFileSync(historyPath, "utf8")).filter((r) => r.week !== week) : [];
  const journey = transitions.rows && pagesClean ? summarizeJourney({ transitions: transitions.rows, pagesClean }) : null;
  const workContext = landing.rows ? summarizeWorkContext(landing.rows) : null;
  const operations = buildOperations(week, asOf, pending);
  const adsenseHistory = readCsvIfExists(join(PROJECT_ROOT, datasetDir("adsense.history"), "history.csv"));
  const weeklyRevenue = summarizeWeeklyRevenue({
    week,
    weekStart: isoWeekToDateRange(week).startDate,
    weekEnd: asOf,
    asOf: new Date(`${asOf}T23:59:59Z`),
    adsenseHistory,
    revenueHistory: readJsonIfExists(`${datasetDir("revenue.authenticated")}/revenue-history.json`),
    authLatest: readJsonIfExists(AUTHENTICATED_LATEST),
    a8Results: readJsonIfExists(datasetPath("a8.results")),
    rakutenResults: readJsonIfExists(datasetPath("rakuten.results")),
    daily: readDailyRevenue(),
  });
  const kpiTree = summarizeKpiTree({
    ...readKpiInputs(),
    week,
    asOf,
    gscHistory: readCsvIfExists(join(PROJECT_ROOT, datasetPath("gsc.history"))),
    ga4Finalized: readCsvIfExists(join(PROJECT_ROOT, datasetPath("ga4.history-finalized"))),
    submittedHistory: readCsvIfExists(join(PROJECT_ROOT, datasetPath("gsc.coverage-submitted"))),
    adsenseHistory,
    weeklyRevenue,
    cycleHistory: history,
    journey,
    workContext,
    affiliateRows: readCsvIfExists(join(PROJECT_ROOT, datasetPath("ga4.affiliate-history"))),
    operations,
    authenticated: readJsonIfExists(AUTHENTICATED_LATEST),
    dataQuality: summarizeDataQuality(readJsonIfExists(`${datasetDir("ranking.audits")}/integrity-audit.json`)),
    paidPurchases: summarizePaidPurchases({
      ledger: readJsonIfExists(datasetPath("sales.ledger")),
      liveProductCount: liveProductCountOf(readJsonIfExists(datasetPath("kdp.weekly-publication"))),
      weekStart: isoWeekToDateRange(week).startDate,
      weekEnd: asOf,
      revenueHistory: readJsonIfExists(`${datasetDir("revenue.authenticated")}/revenue-history.json`),
      daily: readDailyRevenue(),
    }),
  });

  const state = {
    schemaVersion: 1,
    week,
    asOf,
    generatedAt: new Date().toISOString(),
    sources: {
      ga4: {
        status: transitions.status === "ok" && landing.status === "ok" && events.status === "ok" && pagesClean ? "ok" : "partial",
        periodStart: transitions.meta?.periodStart ?? landing.meta?.periodStart ?? null,
        periodEnd: transitions.meta?.periodEnd ?? landing.meta?.periodEnd ?? null,
        detail: `transitions=${transitions.status} landing=${landing.status} events=${events.status} pages-clean=${pagesClean ? "ok" : "missing"}`,
      },
      customDimensions: adminStatus,
      ga4Settings: settingsStatus,
      improvements: { status: "ok", detail: `active ${pending.length} 件` },
      effectVerdicts: verdicts ? { status: "ok", detail: `verdicts-${week}.json` } : { status: "missing", detail: `verdicts-${week}.json` },
    },
    kpiTree,
    engine: summarizeEngine({ verdicts, gscRows }),
    operations,
    journey,
    navCoverage: transitions.rows && navClicks ? summarizeNavCoverage({ transitions: transitions.rows, navClicks }) : null,
    workContext,
    dimensionGaps: registeredParams && events.rows
      ? summarizeDimensionGaps({ ledgerEntries, registeredParams, eventVolume: events.rows })
      : null,
    adminAudit,
    improvements: summarizeOverdue(pending, asOf),
  };

  mkdirSync(outDir, { recursive: true });
  // セッションが判断に使う記録なので、形が schema に合わなければ書かずに止める (RECORD-SCHEMA-CONTRACT-01)
  assertDatasetShape("business.measurement-cycle", state);
  writeFileSync(join(outDir, "latest.json"), JSON.stringify(state, null, 2) + "\n");
  writeFileSync(join(outDir, "LATEST.md"), `# 計測→記録→改善サイクル — ${week}\n\n${renderCycleMarkdown(state)}\n`);

  const kpiValue = (id) => kpiTree?.nodes.find((n) => n.id === id) ?? null;
  history.push({
    week,
    periodStart: state.sources.ga4.periodStart ?? "",
    periodEnd: state.sources.ga4.periodEnd ?? "",
    blogToRankingRate: state.journey?.blogToRanking.rate ?? "",
    themesToRankingRate: state.journey?.themesToRanking.rate ?? "",
    workContextPages: state.workContext?.top.length ?? "",
    absentParams: state.dimensionGaps?.absentParams ?? "",
    breakdownReadyEvents: state.dimensionGaps?.groups.filter((g) => g.breakdownReady).length ?? "",
    overdueImprovements: state.improvements.overdue.length,
    gscJudgeable: state.engine.gsc.judgeable,
    gscActive: state.engine.gsc.active,
    searchClicks28d: kpiValue("search-clicks")?.status === "ok" ? kpiValue("search-clicks").value : "",
    workContextSessions: workContext?.qualifyingSessions ?? "",
    activeImprovements: kpiTree?.improvements.active ?? "",
    kpiUnlinked: kpiTree?.improvements.unlinked.length ?? "",
    measurementFreshOk: kpiValue("measurement-freshness")?.value ?? "",
    dataQualityPassRate: summarizeDataQuality(readJsonIfExists(`${datasetDir("ranking.audits")}/integrity-audit.json`))?.passRate ?? "",
  });
  history.sort((a, b) => a.week.localeCompare(b.week));
  writeFileSync(historyPath, toCsv(history, HISTORY_COLUMNS));
  console.log(`[measurement-cycle] ${week} → ${outDir} (ga4=${state.sources.ga4.status} dims=${adminStatus.status} overdue=${state.improvements.overdue.length})`);
}

main();
