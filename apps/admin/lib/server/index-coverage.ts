import fs from "node:fs";

import { inspectionRows, observed, pairedChange } from "@stats47/ops/gsc/lib/index-watch.mjs";
import { fixedRankingPaths, todayInTokyo } from "@stats47/ops/gsc/lib/url-inspection-core.cjs";
import { isIntentionallyNonIndexableResource } from "@stats47/ops/gsc/coverage-policy.mjs";
import { MEASUREMENT_MAX_AGE_MS } from "@stats47/ops/measurement/sources.mjs";
import { SITE } from "@stats47/types";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { gscPages } from "./gsc-pages";
import { fileExists, readCsv, readJson, readText, statePath } from "./state-io";

type Row = Record<string, string | number>;
type Probe = { path: string; source: string; status: number; issues: string[] };
type Watch = {
  baseline: string;
  targets: { path: string; initial: string }[];
  repairs?: { path: string; deployed: string; day?: string; confirmed?: boolean; state?: string; crawl?: string }[];
  history: { day: string; checked: number; indexed: number; fixedChecked?: number; fixedIndexed?: number; pair?: { from: string; matched: number; gained: number; lost: number } }[];
  live?: { day: string; queueDate: string; sitemapSize: number; checks: Probe[] };
};
type QueueEntry = { url: string; current_http: number | null; last_checked: string; gsc_category: string };
type Auth = { source: string; status: string; observedAt: string; code?: string };
type AllPages = { date: string; index_status?: { date: string; indexed: number; not_indexed: number }; totals: Record<string, number> };

const reasons = [
  ["noindex-excluded", "noindex"], ["discovered-not-indexed", "検出・未登録"],
  ["crawled-not-indexed", "クロール済み・未登録"], ["not-found-404", "404"],
  ["redirect", "転送"], ["redirect-error", "転送エラー"], ["server-error-5xx", "サーバーエラー"],
  ["soft-404", "ソフト404"], ["robots-blocked", "robots.txt"],
];

type SubmittedReport = {
  view: string; date: string; week: string;
  index_status: { date: string; indexed: number; not_indexed: number };
  validation?: Record<string, string>; totals: Record<string, number>;
};

export function submittedHistory(records: Row[], details = new Map<string, SubmittedReport>()) {
  const captured = records.filter(r => r.status === "captured" && typeof r.indexed === "number" && typeof r["not-indexed"] === "number")
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  // 履歴CSVには主要な9理由のみ。別の週やサイト全体の内訳は転用しない。
  const reports = captured.map(r => {
    const detail = details.get(String(r.week));
    if (detail?.view !== "ALL_SUBMITTED_URLS" || detail.date !== r.date || detail.week !== r.week ||
        detail.index_status.indexed !== r.indexed || detail.index_status.not_indexed !== r["not-indexed"]) return;
    return detail;
  });
  const labels = new Map(reasons.map(([key, label]) => [key, label]));
  for (const detail of reports) {
    for (const key of Object.keys(detail?.totals ?? {})) {
      if (!labels.has(key) && key !== "indexed-submitted" && key !== "robots-blocked-indexed") labels.set(key, key);
    }
  }
  return captured.map((r, i) => {
    const detail = reports[i];
    const indexed = Number(r.indexed), missing = Number(r["not-indexed"]);
    const counts = [...labels].map(([key, label]) => ({
      label, value: typeof r[key] === "number" ? r[key] : detail?.totals[key] ?? null,
      validation: detail?.validation?.[key],
    }));
    const remainder = counts.slice(0, reasons.length).every(c => c.value !== null) ? missing - counts.reduce((n, c) => n + (c.value ?? 0), 0) : null;
    return { day: String(r.date), asOf: detail?.index_status.date, indexed, missing, counts, remainder,
      rate: indexed + missing ? (100 * indexed / (indexed + missing)).toFixed(1) + "%" : "—" };
  });
}

export function stale(day?: string, today = todayInTokyo()) {
  const age = Date.parse(today) - Date.parse(day ?? "");
  return !Number.isFinite(age) || age < 0 || age > MEASUREMENT_MAX_AGE_MS;
}

export function indexCoverage() {
  const watch = readJson<Watch>(datasetPath("gsc.index-watch"));
  const auth = readJson<{ sources: Auth[] }>(datasetPath("revenue.authenticated")).sources.find(s => s.source === "gsc");
  const dir = datasetDir("gsc.coverage-drilldown");
  const reports = new Map<string, SubmittedReport>();
  for (const week of fs.readdirSync(statePath(dir)).filter(w => /^\d{4}-W\d{2}$/.test(w))) {
    const file = dir + "/" + week + "/submitted-totals.json";
    if (fileExists(file)) reports.set(week, readJson<SubmittedReport>(file));
  }
  const submitted = submittedHistory(readCsv(datasetPath("gsc.coverage-submitted")), reports);
  const overview = fs.readdirSync(statePath(dir)).filter(w => /^\d{4}-W\d{2}$/.test(w) && fileExists(`${dir}/${w}/category-totals.json`))
    .sort().reverse().map(w => readJson<AllPages>(`${dir}/${w}/category-totals.json`)).find(o => o.index_status);
  const queue = readJson<{ source_observed_at: string; queue: QueueEntry[] }>(datasetPath("gsc.coverage-queue"));
  const old = queue.queue.filter(r => r.gsc_category === "not-found-404");
  const crawled = queue.queue.filter(r => r.gsc_category === "crawled-not-indexed");
  const byHttp = (code: number) => old.filter(r => r.current_http === code).length;
  const legacy = {
    source: queue.source_observed_at, size: old.length, gone: byHttp(410), missing: byHttp(404), ok: byHttp(200),
    redirected: old.filter(r => r.current_http && r.current_http >= 300 && r.current_http < 400).length,
    unknown: old.filter(r => !r.current_http).length,
    dates: [...new Set(old.map(r => r.last_checked).filter(Boolean))].sort(),
    crawled: crawled.length, resources: crawled.filter(r => isIntentionallyNonIndexableResource(r.url)).length,
  };
  const snapshots = datasetDir("gsc.url-inspection");
  // 詳細 CSV は git 管理外の live/ (R2 state/gsc/url-inspection/ の写し)。取っていない手元では空として扱う
  const [latest, previousFile] = (fs.existsSync(statePath(snapshots)) ? fs.readdirSync(statePath(snapshots)) : []).filter(f => /^\d{4}-\d{2}-\d{2}\.csv$/.test(f))
    .sort().reverse().map(f => f.slice(0, 10));
  const inspect = (day: string) => inspectionRows(readText(`${snapshots}/${day}.csv`));
  const after = latest ? inspect(latest) : new Map();
  const saved = watch.history.find(h => h.day === latest)?.pair;
  const previous = saved?.from ?? previousFile;
  const change = saved ?? (previousFile ? pairedChange(inspect(previousFile), after) : null);
  const pages = gscPages();
  const traffic = "error" in pages ? undefined : pages;
  const summary = datasetDir("gsc.snapshots") + "/" + traffic?.weeks.at(-1) + "/summary.json";
  const period = traffic && fileExists(summary)
    ? readJson<{ rolling28d?: { periodStart: string; periodEnd: string } }>(summary).rolling28d : undefined;
  const fixed = new Set(fixedRankingPaths(watch.targets));
  const checks = new Map(watch.live?.checks.map(c => [c.path, c]));
  const rows = watch.targets.map(target => {
    const url = SITE.origin + target.path;
    const current = after.get(url);
    return { ...target, url, traffic: period ? traffic?.byPath.get(target.path) : undefined, fixed: fixed.has(target.path), check: checks.get(target.path),
      state: observed(current) ? current.coverageState : current ? "検査エラー" : "今回未検査",
      indexed: current?.verdict === "PASS", crawl: current?.lastCrawlTime?.slice(0, 10) || "—" };
  });
  const issues = watch.live?.checks.filter(c => c.issues.length) ?? [];
  const repairs = (watch.repairs ?? []).map(r => ({ ...r, check: checks.get(r.path) }));
  const rechecked = watch.live?.checks.filter(c => c.source !== "ranking" && c.source !== "repaired") ?? [];
  return { repairs, period, submitted, auth, overview, legacy, watch, latest, previous, change, fixedCount: fixed.size, rows, issues, rechecked };
}
