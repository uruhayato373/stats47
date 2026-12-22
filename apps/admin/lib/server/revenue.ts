import "server-only";

import fs from "node:fs";

import { KDP_LISTINGS } from "../../../../config/paths.mjs";
import { isoWeekRange } from "@stats47/ops/metrics/periods.mjs";
import { readSurfaceWindow } from "@stats47/ops/metrics/decision-report.mjs";
import { flaggedUnits, type UnitFlagCriteria } from "@stats47/ops/metrics/lib/adsense-unit-flags.mjs";
import { attachSearchToPageSurfaces, PAGE_SURFACES_HISTORY_FILE } from "@stats47/ops/metrics/lib/adsense-page-types.mjs";

import {
  cached,
  fileExists,
  readCsv,
  readJson,
  readText,
  statePath,
  TTL,
  wrap,
  type Wrapped,
} from "./state-io";
import { datasetDir, datasetPath } from "../../../../config/datasets.mjs";

/**
 * 収益。★「未計測」を「0 円」として出さない。
 * 商品売上は証拠ファイルのsha256を持つ sales-ledger.json だけを実測として扱う。
 */

const ADSENSE = datasetDir("adsense.reports");
const GSC_SNAPSHOTS = datasetDir("gsc.snapshots");

export interface RevenueChannel {
  channel: string;
  /** measured = 実測値がある / unmeasured = 計測経路が無い */
  state: "measured" | "unmeasured";
  note: string;
}

/** 計測範囲。画面の冒頭バナーで必ず出す */
interface ProductSalesObservation {
  id: string;
  channel: "kdp";
  productId: string;
  periodStart: string;
  periodEnd: string;
  orders: number;
  units: number;
  netRevenueYen: number;
  refunds: number;
  kenpRead?: number;
  evidencePath: string;
  evidenceSha256: string;
  recordedAt: string;
}

interface ProductSalesLedger {
  schemaVersion: 1;
  observations: ProductSalesObservation[];
}

export interface ProductSalesSummary {
  observations: ProductSalesObservation[];
  netRevenueYen: number;
  orders: number;
  units: number;
  latestPeriodEnd: string | null;
}

export interface AdsenseWeek {
  week: string;
  earnings: number;
  page_views: number;
  rpm: number;
  impressions: number;
  clicks: number;
  ctr: number;
  [k: string]: string | number;
}

export interface BreakdownTable {
  file: string;
  label: string;
  latestWeek: string;
  columns: string[];
  rows: Array<Record<string, string | number>>;
}

export interface PageSurfaceRow {
  surface: string;
  label: string;
  page_type_label: string;
  page_views: number;
  ad_impressions: number;
  ad_clicks: number;
  revenue_yen: number;
  revenue_share: number | "";
  revenue_per_1000_pv: number | "";
  search_clicks?: number;
  search_impressions?: number;
}

export interface PageSurfaceSummary {
  weeks: string[];
  total: { page_views: number; revenue_yen: number };
  rows: PageSurfaceRow[];
  search: { missingWeeks: string[]; clicks: number | ""; impressions: number | "" };
}

export interface RevenueSummary {
  adsense: Wrapped<{ columns: string[]; weeks: AdsenseWeek[] }>;
  pageSurfaces: Wrapped<PageSurfaceSummary | null>;
  breakdowns: Wrapped<BreakdownTable[]>;
  latestMd: Wrapped<string>;
  impactMd: Wrapped<string>;
  candidates: Wrapped<{ week: string | null; candidates: Array<Record<string, unknown>> }>;
  productSales: Wrapped<ProductSalesSummary>;
  coverage: RevenueChannel[];
}

const BREAKDOWNS: Array<{ file: string; label: string; key: string }> = [
  { file: "history-devices.csv", label: "デバイス別", key: "platform" },
  { file: "history-units.csv", label: "ユニット別", key: "ad_unit" },
  { file: "history-formats.csv", label: "フォーマット別", key: "ad_format" },
  { file: "history-placements.csv", label: "配置別", key: "placement" },
  { file: "history-bid-types.csv", label: "入札型別", key: "bid_type" },
];

function readAdsense(): RevenueSummary["adsense"] {
  return wrap(() => {
    const rows = readCsv(`${ADSENSE}/history.csv`) as unknown as AdsenseWeek[];
    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    // 新しい週を上に (直近を見たいので)
    const weeks = [...rows].sort((a, b) => String(b.week).localeCompare(String(a.week)));
    return { columns, weeks };
  });
}

/** 内訳 CSV は最新週だけ出す (全週を並べても読めない) */
function readBreakdowns(): RevenueSummary["breakdowns"] {
  return wrap(() => {
    const out: BreakdownTable[] = [];
    for (const b of BREAKDOWNS) {
      if (!fileExists(`${ADSENSE}/${b.file}`)) continue;
      const rows = readCsv(`${ADSENSE}/${b.file}`);
      if (rows.length === 0) continue;
      const latestWeek = String(
        rows.reduce((max, r) => (String(r.week) > max ? String(r.week) : max), ""),
      );
      const latest = rows
        .filter((r) => String(r.week) === latestWeek)
        .sort((a, b2) => Number(b2.earnings ?? 0) - Number(a.earnings ?? 0));
      const flags =
        b.file === "history-units.csv"
          ? flaggedUnits(rows, readJson<UnitFlagCriteria>(datasetPath("adsense.unit-flag-criteria")))
          : null;
      out.push({
        file: b.file,
        label: b.label,
        latestWeek,
        columns: flags ? ["基準", ...Object.keys(rows[0])] : Object.keys(rows[0]),
        rows: flags ? latest.map((r) => ({ 基準: flags.has(String(r.code_slot)) ? "下回り" : "", ...r })) : latest,
      });
    }
    return out;
  });
}

/** 掲載面別 (直近 4 週の合算)。集計は CLI (npm run adsense:surfaces) と同じ関数。履歴が無ければ null (未取得) */
function readPageSurfaces(): RevenueSummary["pageSurfaces"] {
  return wrap(() => {
    const rel = `${ADSENSE}/${PAGE_SURFACES_HISTORY_FILE}`;
    if (!fileExists(rel)) return null;
    const base = readSurfaceWindow(readText);
    if (!base) return null;
    const pagesByWeek: Record<string, unknown[]> = {};
    for (const w of base.weeks as string[]) {
      const p = `${GSC_SNAPSHOTS}/${w}/pages-finalized7d.csv`;
      if (fileExists(p)) pagesByWeek[w] = readCsv(p);
    }
    return attachSearchToPageSurfaces(base, pagesByWeek) as PageSurfaceSummary;
  });
}

function readMd(rel: string): Wrapped<string> {
  return wrap(() => {
    if (!fileExists(rel)) throw new Error(`${rel} が無い`);
    return readText(rel);
  });
}

function readCandidates(): RevenueSummary["candidates"] {
  return wrap(() => {
    const rel = `${ADSENSE}/candidates-latest.json`;
    if (!fs.existsSync(statePath(rel))) throw new Error("candidates-latest.json が無い");
    const d = readJson<Record<string, any>>(rel);
    return { week: d.week ?? null, candidates: d.candidates ?? [] };
  });
}

/** 販売台帳 (証拠つきの実測だけ)。/strategy/revenue が読む */
export function readProductSales(): RevenueSummary["productSales"] {
  return wrap(() => {
    const ledger = readJson<ProductSalesLedger>(
      datasetPath("sales.ledger"),
    );
    if (ledger.schemaVersion !== 1 || !Array.isArray(ledger.observations)) {
      throw new Error("sales-ledger.json のschemaが不正");
    }
    const observations = [...ledger.observations].sort((a, b) =>
      b.periodEnd.localeCompare(a.periodEnd),
    );
    return {
      observations,
      netRevenueYen: observations.reduce((sum, row) => sum + row.netRevenueYen, 0),
      orders: observations.reduce((sum, row) => sum + row.orders, 0),
      units: observations.reduce((sum, row) => sum + row.units, 0),
      latestPeriodEnd: observations[0]?.periodEnd ?? null,
    };
  });
}

function readPublishedCounts(): { kindle: number } {
  const kdp = readJson<{
    listings: Record<string, { kdpStatus?: string; asin?: string | null }>;
  }>(KDP_LISTINGS);
  return {
    kindle: Object.values(kdp.listings).filter(
      (row) => row.kdpStatus === "live" && Boolean(row.asin),
    ).length,
  };
}

const REVENUE_HISTORY = `${datasetDir("revenue.authenticated")}/revenue-history.json`;
/** 自動取得の観測をこの日数より古いものは「計測中」と見なさない (日次収集が止まったら未計測に戻す) */
const AUTO_FRESH_DAYS = 3;

/** チャネルごとの自動取得 (revenue-history.json) の最新観測日。読めなければ空 */
function latestAutoObservation(): Map<string, string> {
  const latest = new Map<string, string>();
  if (!fileExists(REVENUE_HISTORY)) return latest;
  const history = readJson<{ entries?: { channel?: string; date?: string }[] }>(REVENUE_HISTORY);
  for (const e of history.entries ?? []) {
    if (!e.channel || !e.date) continue;
    if ((latest.get(e.channel) ?? "") < e.date) latest.set(e.channel, e.date);
  }
  return latest;
}

function autoState(date: string | undefined): { fresh: boolean; label: string } {
  if (!date) return { fresh: false, label: "自動取得の記録なし" };
  const age = Math.floor((Date.now() - Date.parse(`${date}T00:00:00+09:00`)) / 86400000);
  return { fresh: age <= AUTO_FRESH_DAYS, label: `自動取得 最新 ${date}${age > AUTO_FRESH_DAYS ? ` (${age}日前・停止中)` : ""}` };
}

/**
 * 週次 CSV の最新週の日曜からこの日数を超えたら AdSense を「計測中」と見なさない。週次の取得は土曜に前の週 (月〜日) を
 * 記録するので、最新週の日曜から次の土曜の取得までが 13 日。それを過ぎたら土曜の取得が抜けている。
 */
const ADSENSE_FRESH_DAYS = 13;
const DAY_MS = 86_400_000;

/**
 * AdSense の計測範囲の行。週次 CSV (history.csv) の最新週が新しいときだけ measured にする (CONTENT-FOLLOWUP-01。
 * 以前は定数の measured で、週次の取得が止まってもゲート表の AdSense 行は通過のままだった)。
 */
export function adsenseCoverage(latestWeek: string | null, now: number = Date.now()): RevenueChannel {
  const channel = "AdSense";
  if (!latestWeek) return { channel, state: "unmeasured", note: "週次 CSV (history.csv) を読めない" };
  let sunday: string;
  try {
    sunday = isoWeekRange(latestWeek).sunday;
  } catch {
    return { channel, state: "unmeasured", note: `週次 CSV の最新週を読めない (${latestWeek})` };
  }
  const age = Math.floor((now - Date.parse(`${sunday}T00:00:00+09:00`)) / DAY_MS);
  return age <= ADSENSE_FRESH_DAYS
    ? { channel, state: "measured", note: `週次 CSV (history.csv ほか 5 種) 最新 ${latestWeek}` }
    : { channel, state: "unmeasured", note: `週次 CSV 最新 ${latestWeek} (週末から${age}日・停止中)` };
}

function latestAdsenseWeek(adsense: RevenueSummary["adsense"]): string | null {
  if ("error" in adsense) return null;
  return adsense.weeks[0] ? String(adsense.weeks[0].week) : null;
}

function revenueCoverage(
  productSales: RevenueSummary["productSales"],
  adsense: RevenueSummary["adsense"],
): RevenueChannel[] {
  const auto = wrap(latestAutoObservation);
  const autoDate = (channel: string) => ("error" in auto ? undefined : auto.get(channel));
  const kdpAuto = autoState(autoDate("kdp"));
  const noteAuto = autoState(autoDate("note"));
  const counts = wrap(readPublishedCounts);
  const observations = "error" in productSales ? [] : productSales.observations;
  const kindlePeriods = observations.filter((row) => row.channel === "kdp").length;
  const kindleCount = "error" in counts ? "?" : String(counts.kindle);

  return [
    adsenseCoverage(latestAdsenseWeek(adsense)),
    {
      channel: "アフィリエイト",
      state: "unmeasured",
      note: "成果 state 未作成。GA4 の表示・クリックは売上ではない",
    },
    {
      channel: "Kindle (KDP)",
      state: kindlePeriods > 0 || kdpAuto.fresh ? "measured" : "unmeasured",
      note: `${kindleCount}冊販売中・${kdpAuto.label} (ロイヤリティ見積り)・証拠付き販売期間 ${kindlePeriods}件`,
    },
    {
      channel: "note",
      state: noteAuto.fresh ? "measured" : "unmeasured",
      note: `${noteAuto.label} (売上 API・手数料控除前)`,
    },
  ];
}

export function revenueSummary(): RevenueSummary {
  // 週次更新なので 60 秒で読み直しても意味がない
  return cached("revenue", TTL.weekly, () => {
    const productSales = readProductSales();
    const adsense = readAdsense();
    return {
      adsense,
      pageSurfaces: readPageSurfaces(),
      breakdowns: readBreakdowns(),
      latestMd: readMd(`${ADSENSE}/LATEST.md`),
      impactMd: readMd(`${ADSENSE}/impact-LATEST.md`),
      candidates: readCandidates(),
      productSales,
      coverage: revenueCoverage(productSales, adsense),
    };
  });
}
