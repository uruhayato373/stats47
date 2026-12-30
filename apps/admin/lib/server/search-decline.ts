import "server-only";

import fs from "node:fs";
import path from "node:path";

import { PAGE_SURFACE_LABELS } from "@stats47/ops/metrics/lib/adsense-page-types.mjs";
import { classifyPageSurface } from "@stats47/ops/metrics/page-type.mjs";
import { resolvePeriods } from "@stats47/ops/metrics/periods.mjs";
import { revenueCatalog } from "@stats47/ops/metrics/revenue-catalog";

import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";
import { buildDeclineRows, comparableError, decisionIndex, findInRecord, relatedCards, settling, statusOf, type CardLike, type DeclineRow, type DeclineStatus, type LandingRecord, type RecordHit, type SearchRecord } from "../search-decline";
import { sortAnalyses, type AnalysisRecord } from "../analyses";
import { listAnalyses } from "./analyses";
import { projectRoot, SITE } from "./project-root";
import { cached, fileExists, hasError, readCsv, readJson, TTL, wrap, type Wrapped } from "./state-io";
import { todoBoard } from "./todo";

type Period = { periodStart: string; periodEnd: string; windowDays: number };
type GscSummary = { generatedAt?: string; rolling28d?: Period & { kpis?: { clicks: number; impressions: number } }; finalized7d?: Period };

const gscDir = (week: string) => `${datasetDir("gsc.snapshots")}/${week}`;
const landingFile = (week: string) => `${datasetDir("ga4.snapshots")}/${week}/landing-context`;

/** ページ別の 28 日の記録がある週 (古い順) */
export function searchWeeks(): string[] {
  return fs
    .readdirSync(path.join(projectRoot(), datasetDir("gsc.snapshots")))
    .filter((w) => /^\d{4}-W\d{2}$/.test(w) && fileExists(`${gscDir(w)}/pages.csv`))
    .sort();
}

/** 見出し付き (#) と query 付きの行は別ページとして足さず、件数だけ数える (パスの完全一致で比べる) */
function readPages(file: string): { byPath: Map<string, SearchRecord>; skipped: number } {
  const byPath = new Map<string, SearchRecord>();
  let skipped = 0;
  for (const row of readCsv(file)) {
    const url = String(row.page);
    if (/[?#]/.test(url) || !url.startsWith(SITE)) {
      skipped++;
      continue;
    }
    byPath.set(decodeURI(url.slice(SITE.length)) || "/", { clicks: Number(row.clicks), impressions: Number(row.impressions), position: typeof row.position === "number" ? row.position : null });
  }
  return { byPath, skipped };
}

function readWindow(week: string) {
  const summary = readJson<GscSummary>(`${gscDir(week)}/summary.json`);
  if (!summary.rolling28d) throw new Error(`${week} の検索の期間の記録が無い`);
  const { byPath, skipped } = readPages(`${gscDir(week)}/pages.csv`);
  const sum = (key: "clicks" | "impressions") => [...byPath.values()].reduce((total, r) => total + r[key], 0);
  return { week, period: summary.rolling28d, generatedAt: summary.generatedAt ?? null, byPath, skipped, pages: { clicks: sum("clicks"), impressions: sum("impressions") }, site: summary.rolling28d.kpis ?? null };
}

/** 国内の着地。期間・国・取得状態が契約と違えば使わない (別の期間で埋めない) */
function readLanding(week: string): Wrapped<{ byPath: Map<string, LandingRecord>; period: Period; generatedAt: string }> {
  return wrap(() => {
    const meta = readJson<Period & { status: string; countryFilter: string; generatedAt: string }>(`${landingFile(week)}.meta.json`);
    const expected = resolvePeriods({ source: "ga4", week }).rolling28d;
    if (meta.status !== "ok" || meta.countryFilter !== "Japan" || meta.periodStart !== expected.periodStart || meta.periodEnd !== expected.periodEnd) throw new Error(`${week} の国内の着地の期間か取得状態が合わない`);
    const byPath = new Map<string, LandingRecord>();
    for (const row of readCsv(`${landingFile(week)}.csv`)) byPath.set(String(row.landingPage), { sessions: Number(row.sessions), pagesPerSession: Number(row.pagesPerSession) });
    return { byPath, period: { periodStart: meta.periodStart, periodEnd: meta.periodEnd, windowDays: meta.windowDays }, generatedAt: meta.generatedAt };
  });
}

function catalogByPath() {
  return cached("decline-catalog", TTL.weekly, () => new Map(revenueCatalog(projectRoot()).map((p) => [p.href, p])));
}

/** 指定が無ければ、最新の週と、それと重ならない一番近い週を比べる */
export function searchDecline(requested: { before: string | null; after: string | null }) {
  return wrap(() => {
    const weeks = searchWeeks();
    const after = requested.after && weeks.includes(requested.after) ? requested.after : weeks.at(-1);
    if (!after) throw new Error("ページ別の検索の記録が 1 週も無い");
    const afterStart = readJson<GscSummary>(`${gscDir(after)}/summary.json`).rolling28d?.periodStart ?? "";
    const nearest = [...weeks].reverse().find((w) => w < after && (readJson<GscSummary>(`${gscDir(w)}/summary.json`).rolling28d?.periodEnd ?? "9999") < afterStart);
    const before = requested.before && weeks.includes(requested.before) ? requested.before : nearest;
    if (!before) throw new Error(`${after} と重ならない前の期間の記録が無い`);
    return cached(`search-decline:${before}:${after}`, TTL.weekly, () => {
      const windows = { before: readWindow(before), after: readWindow(after) };
      const problem = comparableError(windows.before.period, windows.after.period);
      if (problem) throw new Error(`${before} と ${after} は比べられない: ${problem}`);
      const landing = { before: readLanding(before), after: readLanding(after) };
      const catalog = catalogByPath();
      const rows = buildDeclineRows(
        { before: windows.before.byPath, after: windows.after.byPath },
        { before: hasError(landing.before) ? null : landing.before.byPath, after: hasError(landing.after) ? null : landing.after.byPath },
        (p) => {
          const page = catalog.get(p);
          return { title: page?.title || p, surface: PAGE_SURFACE_LABELS[classifyPageSurface(p) as keyof typeof PAGE_SURFACE_LABELS], published: page?.published ?? false };
        },
      );
      return { weeks, before: windows.before, after: windows.after, landing, rows };
    });
  });
}

export interface WeekPoint {
  week: string;
  period: Period;
  /** その週の記録に行が無い = null (0 ではない) */
  value: SearchRecord | null;
}

/** 確定 7 日の週ごとの推移 (直近 8 週)。ページ別の記録を残していない週は並べず、理由を画面で出す */
export function weeklySeries(target: string): WeekPoint[] {
  return cached(`decline-weekly`, TTL.weekly, () =>
    searchWeeks()
      .slice(-8)
      .filter((week) => fileExists(`${gscDir(week)}/pages-finalized7d.csv`))
      .map((week) => ({ week, period: readJson<GscSummary>(`${gscDir(week)}/summary.json`).finalized7d!, byPath: readPages(`${gscDir(week)}/pages-finalized7d.csv`).byPath })),
  ).map(({ week, period, byPath }) => ({ week, period, value: byPath.get(target) ?? null }));
}

/** kind: work = 作業の期日 / effect = 出した施策の判定日 */
type RelatedCard = CardLike & { href: string; layer: string; kind: "work" | "effect" };

function cards(): { cards: RelatedCard[]; error?: string } {
  const board = todoBoard();
  if (board.error) return { cards: [], error: board.error };
  const list: RelatedCard[] = board.items
    .filter((c) => c.id && (c.layer === "backlog" || c.layer === "annual"))
    .map((c) => ({ id: c.id, title: c.title, body: c.body, due: c.due, layer: c.layerLabel, kind: "work", href: c.layer === "backlog" ? `/plan/backlog?id=${encodeURIComponent(c.id!)}` : "/plan/year" }));
  for (const r of board.improvements) {
    list.push({ id: r.id, title: r.title, body: r.metric, due: r.due.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? null, layer: "効果の判定待ち", kind: "effect", href: `/strategy/effects?id=${encodeURIComponent(r.id)}` });
  }
  return { cards: list };
}

/** 一覧の並べ替え用: その行に関係する原票の一番近い期日 */
export function dueLookup(): (row: DeclineRow) => string | null {
  const { cards: all } = cards();
  const dated = all.filter((c) => c.due);
  return (row) => relatedCards(dated, row.path, row.title)[0]?.card.due ?? null;
}

/** ページの対応の状況 (分析記録の処置とその期限、記事の公開日・更新日から決める) */
export function statusLookup(now: Date = new Date()): Wrapped<(path: string) => DeclineStatus> {
  return wrap(() => {
    const index = cached("decline-decisions", TTL.daily, () => {
      const { records, error } = listAnalyses();
      if (error) throw new Error(error);
      return decisionIndex(records);
    });
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(now);
    const articles = cached("decline-articles", TTL.daily, () => new Map(readJson<{ articles: Array<{ slug: string; publishedAt?: string; updatedAt?: string }> }>(datasetPath("blog.articles")).articles.map((a) => [`/blog/${a.slug}`, a])));
    return (target: string) => {
      const article = articles.get(target);
      const wait = article ? settling(article, today) : null;
      return statusOf([...(index.get(target) ?? []), ...(wait ? [wait] : [])], today);
    };
  });
}

type UrlAudit = { generatedAt: string; fixes: Record<string, { label: string; urls: string[]; urlsAreSample: boolean }>; links: { broken: Array<{ target: string; from: string[] }>; redirected: Array<{ target: string; final: string; from: string[] }> } };

/** 1 ページの根拠: 過去の分析の行・関係する原票・全 URL 検査の指摘。どれも元の記録から読み、ここに写しを持たない */
export function pageEvidence(target: string, title: string) {
  const { records, error } = listAnalyses();
  const analyses: Array<{ record: AnalysisRecord; hits: RecordHit[] }> = sortAnalyses(records)
    .map((record) => ({ record, hits: findInRecord(record.body, target) }))
    .filter((a) => a.hits.length > 0);
  const ledger = cards();
  const audit = wrap(() => {
    const report = readJson<UrlAudit>(`${datasetDir("site.link-audit")}/url-audit.json`);
    return {
      generatedAt: report.generatedAt,
      problems: Object.values(report.fixes).filter((f) => f.urls.includes(target)).map((f) => f.label),
      sampled: Object.values(report.fixes).some((f) => f.urlsAreSample),
      links: [...report.links.broken.map((l) => ({ ...l, final: null })), ...report.links.redirected].filter((l) => l.from.includes(target)).map((l) => ({ target: l.target, final: l.final })),
    };
  });
  return { analyses, analysesError: error ?? null, cards: relatedCards(ledger.cards, target, title), cardsError: ledger.error ?? null, audit };
}
