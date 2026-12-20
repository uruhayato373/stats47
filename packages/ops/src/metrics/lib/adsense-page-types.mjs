/**
 * adsense-page-types — AdSense の収益をページ種別 (ランキング・ブログ記事…) ごとに読む週次記録の形 (pure)。
 *
 * 2026-11-12 オーナー依頼「広告のクリックをページの種別ごとに集計・分析できるように」。
 * AdSense のページ別レポート (PAGE_URL) はプライバシーの閾値で毎週 0 行なので使えない。AdSense と GA4 は
 * 2026-10-13 にリンク済みで、GA4 の pagePath × publisherAdImpressions / publisherAdClicks / totalAdRevenue が
 * ページ別に取れる。ページ種別への分類は page-type.mjs (コードの正本) をそのまま使う。
 *
 * - 期間は AdSense の確定 7 日と同じ窓 (periods.mjs の source "adsense") にし、AdSense の合計と照らせるようにする。
 * - 国で絞らない (AdSense の収益は全世界で、絞ると合計が AdSense の画面と合わなくなる)。PV も同じ条件の GA4 の値。
 * - クリックは週に数十回なので、ページ種別の判断には 1,000 PV あたりの収益を使う (クリック率は参考)。
 */
import { aggregateByPageSurface, aggregateByPageType, classifyPageSurface, PAGE_SURFACES, PAGE_SURFACE_PARENT, PAGE_SURFACE_VERSION, PAGE_TYPES } from "../page-type.mjs";

export const PAGE_TYPES_SNAPSHOT_FILE = "page-types.csv";
export const PAGE_TYPES_HISTORY_FILE = "history-page-types.csv";

/** GA4 に投げる指標 (順番は CSV の列と対応させない。列は下の FIELDS) */
export const GA4_PAGE_TYPE_METRICS = Object.freeze([
  "screenPageViews",
  "publisherAdImpressions",
  "publisherAdClicks",
  "totalAdRevenue",
]);

export const PAGE_TYPE_FIELDS = Object.freeze([
  "page_type",
  "pages",
  "page_views",
  "ad_impressions",
  "ad_clicks",
  "revenue_yen",
  "revenue_per_1000_pv",
]);

export const PAGE_TYPE_HISTORY_FIELDS = Object.freeze(["week", ...PAGE_TYPE_FIELDS]);

/** ページ種別の日本語名 (要約の表に出す) */
export const PAGE_TYPE_LABELS = Object.freeze({
  "ranking-detail": "ランキング",
  "blog-detail": "ブログ記事",
  "area-detail": "地域 (県・市区町村)",
  "theme-detail": "テーマ",
  category: "カテゴリ",
  search: "検索",
  home: "ホーム",
  other: "その他",
});

const round = (n, digits) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

/**
 * GA4 の pagePath 行 (GA4_PAGE_TYPE_METRICS の値を持つ) をページ種別の行にする。
 * 行の並びは収益の多い順。全ページ種別を必ず出す (0 の種別も 0 として残し、欠けと区別する)。
 */
export function buildPageTypeRows(ga4Rows) {
  const agg = aggregateByPageType(ga4Rows, { pathKey: "pagePath", metricKeys: [...GA4_PAGE_TYPE_METRICS] });
  return PAGE_TYPES.map((t) => {
    const a = agg[t];
    const pv = a.screenPageViews;
    return {
      page_type: t,
      pages: a.pages,
      page_views: pv,
      ad_impressions: a.publisherAdImpressions,
      ad_clicks: a.publisherAdClicks,
      revenue_yen: round(a.totalAdRevenue, 2),
      revenue_per_1000_pv: pv > 0 ? round((a.totalAdRevenue / pv) * 1000, 2) : "",
    };
  }).sort((x, y) => y.revenue_yen - x.revenue_yen || (x.page_type < y.page_type ? -1 : 1));
}

export const PAGE_SURFACES_SNAPSHOT_FILE = "page-surfaces.csv";
export const PAGE_SURFACES_HISTORY_FILE = "history-page-surfaces.csv";
export const PAGE_SURFACE_FIELDS = Object.freeze(["surface", "version", ...PAGE_TYPE_FIELDS]);
export const PAGE_SURFACE_HISTORY_FIELDS = Object.freeze(["week", ...PAGE_SURFACE_FIELDS]);

/** 掲載面の日本語名 (要約の表と管理画面に出す) */
export const PAGE_SURFACE_LABELS = Object.freeze({
  "pref-ranking": "都道府県ランキング",
  blog: "ブログ記事",
  "theme-national": "全国テーマ",
  "theme-pref": "都道府県別テーマ",
  "theme-muni": "市区町村テーマ",
  "theme-city": "市別テーマ",
  "theme-legacy": "テーマ (転送前の旧 URL)",
  "area-pref": "都道府県ページ",
  "area-city": "市区町村ページ",
  "area-other": "地域 (その他)",
  "muni-ranking-national": "全国市区町村ランキング",
  "muni-ranking-pref": "県内市区町村ランキング",
  survey: "調査別ページ",
  "geo-data": "GIS データページ",
  "geo-analysis": "GIS 分析ページ",
  category: "カテゴリ",
  search: "検索",
  home: "ホーム",
  "other-rest": "その他",
});

/**
 * GA4 の pagePath 行を掲載面の行にする (buildPageTypeRows と同じ入力・同じ指標)。
 * 全掲載面を必ず出す (0 の掲載面も 0 として残し、欠けと区別する)。page_type は親のページ種別で、
 * 親ごとに足すと buildPageTypeRows の値に戻る。
 */
export function buildPageSurfaceRows(ga4Rows) {
  const agg = aggregateByPageSurface(ga4Rows, { pathKey: "pagePath", metricKeys: [...GA4_PAGE_TYPE_METRICS] });
  return PAGE_SURFACES.map((s) => {
    const a = agg[s];
    const pv = a.screenPageViews;
    return {
      surface: s,
      version: PAGE_SURFACE_VERSION,
      page_type: a.pageType,
      pages: a.pages,
      page_views: pv,
      ad_impressions: a.publisherAdImpressions,
      ad_clicks: a.publisherAdClicks,
      revenue_yen: round(a.totalAdRevenue, 2),
      revenue_per_1000_pv: pv > 0 ? round((a.totalAdRevenue / pv) * 1000, 2) : "",
    };
  }).sort((x, y) => y.revenue_yen - x.revenue_yen || (x.surface < y.surface ? -1 : 1));
}

/** 掲載面の履歴の行に、その週の行を入れ替えて返す (週 → 収益の多い順) */
export function upsertPageSurfaceHistory(historyRows, week, snapshotRows) {
  const rows = (historyRows ?? []).filter((r) => r.week !== week);
  rows.push(...snapshotRows.map((r) => ({ week, ...r })));
  return rows.sort((a, b) => (a.week !== b.week ? (a.week < b.week ? -1 : 1) : Number(b.revenue_yen) - Number(a.revenue_yen) || (a.surface < b.surface ? -1 : 1)));
}

/**
 * 掲載面の履歴を直近 N 週で合算する (CLI と管理画面が同じ関数を使う)。
 * 掲載面ごとの 1 週の値は小さく振れるので、判断は合算で読む。週が N に満たなければある分だけ使い、weeks に実際の週を返す。
 * 履歴が空なら null (未取得を 0 円の表にしない)。
 */
export function summarizePageSurfaceWindow(historyRows, weekCount = 4) {
  const weeks = [...new Set((historyRows ?? []).map((r) => r.week))].sort().slice(-weekCount);
  if (weeks.length === 0) return null;
  const acc = new Map();
  for (const r of historyRows) {
    if (!weeks.includes(r.week)) continue;
    const a = acc.get(r.surface) ?? { surface: r.surface, page_type: r.page_type, page_views: 0, ad_impressions: 0, ad_clicks: 0, revenue_yen: 0 };
    a.page_views += Number(r.page_views) || 0;
    a.ad_impressions += Number(r.ad_impressions) || 0;
    a.ad_clicks += Number(r.ad_clicks) || 0;
    a.revenue_yen += Number(r.revenue_yen) || 0;
    acc.set(r.surface, a);
  }
  const total = [...acc.values()].reduce((s, a) => ({ page_views: s.page_views + a.page_views, revenue_yen: s.revenue_yen + a.revenue_yen }), { page_views: 0, revenue_yen: 0 });
  const rows = [...acc.values()]
    .map((a) => ({
      ...a,
      label: PAGE_SURFACE_LABELS[a.surface] ?? a.surface,
      page_type_label: PAGE_TYPE_LABELS[a.page_type] ?? a.page_type,
      revenue_yen: round(a.revenue_yen, 2),
      revenue_share: total.revenue_yen > 0 ? round((a.revenue_yen / total.revenue_yen) * 100, 1) : "",
      revenue_per_1000_pv: a.page_views > 0 ? round((a.revenue_yen / a.page_views) * 1000, 1) : "",
    }))
    .sort((x, y) => y.revenue_yen - x.revenue_yen || (x.surface < y.surface ? -1 : 1));
  return { weeks, total: { page_views: total.page_views, revenue_yen: round(total.revenue_yen, 2) }, rows };
}

/**
 * 掲載面の合算 (summarizePageSurfaceWindow の結果) に、同じ週の検索実績 (GSC のページ別・確定 7 日) を掲載面ごとに足す。
 * pagesByWeek は { [week]: [{ page, clicks, impressions }] }。対象の週が 1 つでも欠けたら検索の列は埋めず、
 * search.missingWeeks に欠けた週を返す (欠けた週を 0 として足さない)。
 * 収益は GA4 (全世界)、検索は GSC のページ単位の集計で母集団が違うので、割り算の列は作らない。
 */
export function attachSearchToPageSurfaces(summary, pagesByWeek) {
  if (!summary) return summary;
  const missingWeeks = summary.weeks.filter((w) => !Array.isArray(pagesByWeek?.[w]));
  if (missingWeeks.length > 0) return { ...summary, search: { missingWeeks, clicks: "", impressions: "" } };
  const acc = new Map();
  for (const w of summary.weeks) {
    for (const r of pagesByWeek[w]) {
      let path;
      try {
        path = new URL(r.page).pathname;
      } catch {
        path = String(r.page ?? "");
      }
      const key = classifyPageSurface(path);
      const a = acc.get(key) ?? { clicks: 0, impressions: 0 };
      a.clicks += Number(r.clicks) || 0;
      a.impressions += Number(r.impressions) || 0;
      acc.set(key, a);
    }
  }
  const known = new Set(summary.rows.map((r) => r.surface));
  const extra = [...acc.keys()].filter((k) => !known.has(k)).map((surface) => ({
    surface, page_type: PAGE_SURFACE_PARENT[surface], label: PAGE_SURFACE_LABELS[surface] ?? surface,
    page_type_label: PAGE_TYPE_LABELS[PAGE_SURFACE_PARENT[surface]] ?? "", page_views: 0, ad_impressions: 0, ad_clicks: 0,
    revenue_yen: 0, revenue_share: "", revenue_per_1000_pv: "",
  }));
  const rows = [...summary.rows, ...extra].map((r) => ({
    ...r,
    search_clicks: acc.get(r.surface)?.clicks ?? 0,
    search_impressions: acc.get(r.surface)?.impressions ?? 0,
  }));
  const total = [...acc.values()].reduce((t, a) => ({ clicks: t.clicks + a.clicks, impressions: t.impressions + a.impressions }), { clicks: 0, impressions: 0 });
  return { ...summary, rows, search: { missingWeeks: [], ...total } };
}

/** その週の掲載面の表 (Markdown の行)。履歴に週が無ければ空配列 (未取得を 0 円の表にしない) */
export function markdownPageSurfaceSection(historyRows, week) {
  const cur = (historyRows ?? []).filter((r) => r.week === week);
  if (cur.length === 0) return [];
  const lines = ["## 掲載面 (ページ種別の内訳・GA4・確定7日と同じ窓・全世界)", "", "| 掲載面 | ページ種別 | ページ数 | PV | 広告の表示 | 収益 | 1,000 PV あたり |", "|---|---|---|---|---|---|---|"];
  for (const r of cur) {
    if (Number(r.page_views) === 0 && Number(r.revenue_yen) === 0) continue;
    const per = r.revenue_per_1000_pv === "" || r.revenue_per_1000_pv === undefined ? "-" : `¥${Number(r.revenue_per_1000_pv).toFixed(1)}`;
    lines.push(`| ${PAGE_SURFACE_LABELS[r.surface] ?? r.surface} | ${PAGE_TYPE_LABELS[r.page_type] ?? r.page_type} | ${r.pages} | ${r.page_views} | ${r.ad_impressions} | ¥${Number(r.revenue_yen).toFixed(0)} | ${per} |`);
  }
  lines.push("", "> 掲載面はページ種別を細かくしたもので、同じ GA4 の行から作る (`page-type.mjs` の `classifyPageSurface`)。ページ種別ごとに足すと上の表に戻る。PV の少ない掲載面の 1,000 PV あたりは週ごとに大きく振れるので、4 週の合計で読む。", "");
  return lines;
}

/** 履歴 (week 列付き) から、その週と直前の週のページ種別の表 (Markdown の行) を作る。履歴に週が無ければ空配列 */
export function markdownPageTypeSection(historyRows, week) {
  const cur = historyRows.filter((r) => r.week === week);
  if (cur.length === 0) return [];
  const prevWeek = [...new Set(historyRows.map((r) => r.week))].filter((w) => w < week).sort().pop() ?? null;
  const prev = new Map(historyRows.filter((r) => r.week === prevWeek).map((r) => [r.page_type, r]));
  const num = (v) => (v === "" || v === undefined || v === null ? null : Number(v));
  const yen = (v) => (num(v) === null ? "-" : `¥${num(v).toFixed(1)}`);
  const total = cur.reduce(
    (s, r) => ({ pv: s.pv + Number(r.page_views), imp: s.imp + Number(r.ad_impressions), clk: s.clk + Number(r.ad_clicks), rev: s.rev + Number(r.revenue_yen) }),
    { pv: 0, imp: 0, clk: 0, rev: 0 },
  );
  const lines = [];
  lines.push("## ページ種別 (GA4・確定7日と同じ窓・全世界)");
  lines.push("");
  lines.push("| ページ種別 | PV | 広告の表示 | クリック | 収益 | 1,000 PV あたり | 前週の 1,000 PV あたり |");
  lines.push("|---|---|---|---|---|---|---|");
  for (const r of cur) {
    if (Number(r.page_views) === 0 && Number(r.revenue_yen) === 0) continue;
    const p = prev.get(r.page_type);
    lines.push(
      `| ${PAGE_TYPE_LABELS[r.page_type] ?? r.page_type} | ${r.page_views} | ${r.ad_impressions} | ${r.ad_clicks} | ¥${Number(r.revenue_yen).toFixed(0)} | ${yen(r.revenue_per_1000_pv)} | ${p ? yen(p.revenue_per_1000_pv) : "-"} |`,
    );
  }
  lines.push(
    `| 合計 | ${total.pv} | ${total.imp} | ${total.clk} | ¥${total.rev.toFixed(0)} | ${total.pv > 0 ? `¥${((total.rev / total.pv) * 1000).toFixed(1)}` : "-"} | |`,
  );
  lines.push("");
  lines.push("> GA4 の AdSense 連携 (2026-10-13〜) のページ別の値を `page-type.mjs` で分類した。合計は AdSense の値より少なく出る週がある (W43 ¥182 対 ¥210、W44 ¥266 対 ¥313。11-04〜11-10 は ¥596 対 ¥611)。収益の総額は上の AdSense の値を使い、この表はページ種別どうしの比較に使う。クリックは少ないので、判断は 1,000 PV あたりで行う。");
  lines.push("");
  return lines;
}

// 生のURLやパラメータは残さない。公開索引に完全一致したIDのみ、同じ週次取得から派生する。

export function publishedRevenue(pages, rows, week) {
  const ids = new Map();
  for (const p of pages) {
    if (!p.published || !p.href?.startsWith("/") || /[?#]/.test(p.href)) continue;
    if (ids.has(p.href)) throw Error("公開パス重複 " + p.id);
    ids.set(p.href,p.id);
  }
  const result = new Map();
  for(const r of rows) {
    const id = ids.get(r.pagePath);
    if(!id) continue;
    const values=[r.screenPageViews,r.publisherAdImpressions,r.totalAdRevenue];
    if(values.some(x=>x==null || !String(x).trim() || !Number.isFinite(Number(x)) || Number(x)<0) ||
       !values.slice(0,2).every(x=>Number.isSafeInteger(Number(x))) || result.has(id))
      throw Error("掲載ページの重複または数値欠測 " + id);
    result.set(id,{week,page_id:id,page_views:Number(values[0]),ad_impressions:Number(values[1]),revenue_yen:round(Number(values[2]),4)});
  }
  return [...result.values()].sort((a,b)=>a.page_id.localeCompare(b.page_id));
}
