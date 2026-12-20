/**
 * AdSense の収益をページ種別ごとに記録する週次の取得 (2026-11-12 オーナー依頼)。
 *
 * AdSense のページ別レポートはプライバシーの閾値で毎週 0 行なので、AdSense とリンク済みの GA4 から
 * pagePath × 広告の表示・クリック・収益を読み、page-type.mjs でページ種別に分けて
 * data/adsense/snapshots/<week>/page-types.csv に書く。履歴と要約 (history-page-types.csv・LATEST.md) は
 * update-history-csv.mjs (npm run metrics:digest) が作る。形の決まりは lib/adsense-page-types.mjs。
 *
 * Usage:
 *   node .claude/scripts/metrics/fetch-adsense-page-types.mjs [YYYY-Www] [--dry-run]
 *   --private-only: 既存の掲載面CSVに一致した週だけ、非公開明細の補完と照合を行う
 *   --dry-run: GA4 を呼ばず、期間と出力先だけを表示する
 *   --surfaces-only: 掲載面 (page-surfaces.csv) だけを書き、掲載面の履歴へ入れる。過去の週の取り直し用で、
 *     記録済みのページ種別 (page-types.csv・history-page-types.csv) は書き換えない。親ごとの合計が記録済みの
 *     ページ種別と合わないときは差を表示する (GA4 が後から値を直した週)
 *
 * 認証: ../../../packages/ops/src/google/google-client.cjs (GOOGLE_SERVICE_ACCOUNT_KEY_JSON env または stats47-*.json)。Property: env GA4_PROPERTY_ID。
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { PROJECT_ROOT, parseWeekArg, toCsv } from "../../../packages/ops/src/metrics/lib/auth.mjs";
import { resolvePeriods } from "../../../packages/ops/src/metrics/periods.mjs";
import {
  GA4_PAGE_TYPE_METRICS,
  publishedRevenue,
  PAGE_TYPE_FIELDS,
  PAGE_TYPES_SNAPSHOT_FILE,
  PAGE_TYPES_HISTORY_FILE,
  PAGE_SURFACE_FIELDS,
  PAGE_SURFACE_HISTORY_FIELDS,
  PAGE_SURFACES_SNAPSHOT_FILE,
  PAGE_SURFACES_HISTORY_FILE,
  buildPageTypeRows,
  buildPageSurfaceRows,
  upsertPageSurfaceHistory,
} from "../../../packages/ops/src/metrics/lib/adsense-page-types.mjs";
import { savePageRevenue, readPageRevenue } from "../../../packages/ops/src/metrics/private-page-revenue.mjs";
// Node 22 でも通常の workspace exports を解決する。索引は明細取得時だけ読み込む。
import "tsx";
import { GA4_PROPERTY_ID } from "../../../packages/types/mirror/site-config.cjs";
import { createGa4DataClient } from "../../../packages/ops/src/google/google-client.cjs";
import { datasetDir } from "../../../config/datasets.mjs";

const PAGE_SIZE = 10000;

/** GA4 の pagePath 行を全件読む (ページ数は週 4,000 前後なので 10,000 件ずつ) */
async function fetchPageRows(analyticsdata, property, periodStart, periodEnd) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const res = await analyticsdata.properties.runReport({
      property,
      requestBody: {
        currencyCode: "JPY",
        orderBys: [{ dimension: { dimensionName: "pagePath" } }],
        dateRanges: [{ startDate: periodStart, endDate: periodEnd }],
        dimensions: [{ name: "pagePath" }],
        metrics: GA4_PAGE_TYPE_METRICS.map((name) => ({ name })),
        limit: PAGE_SIZE,
        offset,
      },
    });
    if (res.data.metadata?.currencyCode && res.data.metadata.currencyCode !== "JPY") throw Error("GA4の通貨不一致");
    const batch = res.data.rows ?? [];
    for (const r of batch) {
      const row = { pagePath: r.dimensionValues?.[0]?.value ?? "" };
      GA4_PAGE_TYPE_METRICS.forEach((name, i) => {
        const value = r.metricValues?.[i]?.value;
        if (value == null || !String(value).trim() || !Number.isFinite(Number(value))) throw Error("GA4の数値欠測 " + name);
        row[name] = value;
      });
      rows.push(row);
    }
    if (batch.length < PAGE_SIZE) {
      if (res.data.rowCount != null && rows.length !== Number(res.data.rowCount)) throw Error("GA4の取得件数が不一致");
      break;
    }
  }
  return rows;
}

async function storeDetails(ga4Rows,week,snapshot) {
    const { revenueCatalog } = await import("../../../packages/ops/src/metrics/revenue-catalog.ts");
    const published = publishedRevenue(revenueCatalog(PROJECT_ROOT), ga4Rows, week);
    if(process.argv.includes("--private-only")) {
      const existing=await readPageRevenue(week,snapshot);
      if(existing.length) {
        if(existing.length!==published.length || existing.some((r,i)=>r.page_id!==published[i].page_id || r.page_views!==published[i].page_views || r.ad_impressions!==published[i].ad_impressions || Math.abs(r.revenue_yen-published[i].revenue_yen)>0.00011))throw Error("既存明細と不一致。上書きせず中止");
        console.log("既存の非公開明細を照合済み");
        return;
      }
    }
    await savePageRevenue(week, snapshot, published);
    console.log("公開ページ別の記録を非公開R2で照合済み");
}

async function main() {
  if(process.argv.includes("--private-only") && process.argv.includes("--surfaces-only"))throw Error("取得モードの重複");
  const week = parseWeekArg();
  // AdSense の確定 7 日と同じ窓にする (AdSense の合計と照らせるように)
  const { periodStart, periodEnd } = resolvePeriods({ source: "adsense", week }).finalized7d;
  const outDir = join(PROJECT_ROOT, datasetDir("adsense.snapshots"), week);
  const outPath = join(outDir, PAGE_TYPES_SNAPSHOT_FILE);
  console.log(`[adsense-page-types] ${week}: ${periodStart} ~ ${periodEnd} → ${outPath}`);
  if (process.argv.includes("--dry-run")) return;

  const analyticsdata = createGa4DataClient();
  const property = `properties/${process.env.GA4_PROPERTY_ID || GA4_PROPERTY_ID}`;
  const ga4Rows = await fetchPageRows(analyticsdata, property, periodStart, periodEnd);
  if (ga4Rows.length === 0) {
    // 0 行を「収益 0 円」として書かない (取得の失敗と区別できなくなる)
    throw new Error("GA4 がページの行を 1 件も返さなかった。AdSense と GA4 のリンク・期間・権限を確認する");
  }
  const rows = buildPageTypeRows(ga4Rows);
  const surfaceRows = buildPageSurfaceRows(ga4Rows);
  const snapshot = toCsv(surfaceRows, [...PAGE_SURFACE_FIELDS]);
  // 検証・補完では確定済みの公開集計を一切更新しない。取得後の改訂があれば結合も止める。
  if (process.argv.includes("--private-only")) {
    const archived = readFileSync(join(outDir,PAGE_SURFACES_SNAPSHOT_FILE),"utf8").replaceAll("\r\n","\n");
    if (archived !== snapshot) throw Error("掲載面の既存集計と不一致。補完を中止");
    await storeDetails(ga4Rows,week,snapshot);
    return;
  }
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, PAGE_SURFACES_SNAPSHOT_FILE), snapshot);
  if (process.argv.includes("--surfaces-only")) {
    backfillSurfaceHistory(week, rows, surfaceRows);
    return;
  }
  writeFileSync(outPath, toCsv(rows, [...PAGE_TYPE_FIELDS]));
  // 明細が欠測でも既存の種別・掲載面の記録を止めない。
  try {
    await storeDetails(ga4Rows,week,snapshot);
  } catch {
    console.warn("::warning title=Private page revenue::公開ページ索引・GA4明細・非公開R2の保存権限を確認してください");
  }
  const total = rows.reduce((s, r) => s + Number(r.revenue_yen), 0);
  console.log(`[adsense-page-types] ${ga4Rows.length} ページ → ページ種別 ${rows.length} 行 (収益の合計 ¥${total.toFixed(0)})`);
}

/** 最小の CSV 読み (この 2 つの履歴は引用符を使わない) */
function readPlainCsv(path) {
  if (!existsSync(path)) return [];
  const [head, ...lines] = readFileSync(path, "utf8").trim().split("\n");
  const cols = head.split(",");
  return lines.filter(Boolean).map((l) => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
}

/** 過去の週の掲載面を履歴へ入れ、記録済みのページ種別との差を表示する (ページ種別の記録は書き換えない) */
function backfillSurfaceHistory(week, typeRows, surfaceRows) {
  const stateDir = join(PROJECT_ROOT, datasetDir("adsense.snapshots"), "..");
  const historyPath = join(stateDir, PAGE_SURFACES_HISTORY_FILE);
  const rows = upsertPageSurfaceHistory(readPlainCsv(historyPath), week, surfaceRows);
  writeFileSync(historyPath, toCsv(rows, [...PAGE_SURFACE_HISTORY_FIELDS]));
  const recorded = new Map(readPlainCsv(join(stateDir, PAGE_TYPES_HISTORY_FILE)).filter((r) => r.week === week).map((r) => [r.page_type, r]));
  if (recorded.size === 0) console.log(`[adsense-page-types] ${week}: 記録済みのページ種別が無いので照合しない`);
  for (const t of typeRows) {
    const rec = recorded.get(t.page_type);
    if (!rec) continue;
    const dPv = t.page_views - Number(rec.page_views);
    const dYen = t.revenue_yen - Number(rec.revenue_yen);
    if (dPv !== 0 || Math.abs(dYen) >= 0.01) console.log(`[adsense-page-types] ${week} ${t.page_type}: 取り直しと記録の差 PV ${dPv >= 0 ? "+" : ""}${dPv} / 収益 ${dYen >= 0 ? "+" : ""}${dYen.toFixed(2)} 円`);
  }
  console.log(`[adsense-page-types] ${week}: 掲載面 ${surfaceRows.length} 行を履歴へ入れた (${PAGE_SURFACES_HISTORY_FILE})`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    console.error(`[adsense-page-types] 失敗: ${error.message || error}`);
    process.exit(1);
  });
}
