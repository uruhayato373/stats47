#!/usr/bin/env tsx
/**
 * 議員向けの自治体財政の本 (全国版 1 冊・K-S1-17・#1389) の数字・図・都道府県の要約・導線を、照合済みの値から作る。
 *
 *   # 1) 取り込みの検査を通した年度別 JSON (stage) と、都道府県の基礎数値・官報告示の概要の原本から作る
 *   node packages/ops/src/open-data/ingest-settlement-card.mjs --src-dir <原本> --stage-dir <stage>
 *   npx tsx .claude/scripts/analysis/local-finance-book.ts --stage-dir <stage> --src-dir <原本> [--qr-module <qrcode の場所>]
 *
 * 原本の manifest.json には card / kenzenka-city のほか、都道府県の基礎数値 (kind: kenzenka-pref) と
 * 官報告示の概要 (kind: gazette, fiscalYear) を入れる。都道府県そのものの 2 比率は、基礎数値と官報告示の概要が
 * 47 団体とも一致しなければ止まる (一致しない値を本に載せない)。
 *
 * 書き出すもの (packages/product-factory/src/channels/kindle/manuscripts/K-S1-17/):
 *   data/facts.json            本文が引く数字のすべて (書き手はここ以外の数字を書かない)
 *   figures/*.svg              図 (出典・年度入り)
 *   11-prefectures.md          都道府県ごとの要約 (データの部分は機械が作り、解説欄は人が書く)
 *   links.json                 章ごとの導線の行き先 (本専用の入口ページ → サイトのページ)
 *   qr/*.svg                   ペーパーバック用の QR コード (--qr-module があるときだけ)
 *
 * 書かないこと: 団体の順位による良し悪し・原因の推測。団体名は法定の状態 (早期健全化基準以上) と兵庫県の要約の位置の説明だけ。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { renderStackedChart, type StackedChart } from "../../../apps/admin/lib/template-composition-stacked";
import { renderGroupBoxplotChart, type GroupBoxplotChart } from "../../../apps/admin/lib/template-group-boxplot";
import { renderRelationshipScatterChart, type ScatterChart } from "../../../apps/admin/lib/template-relationship-scatter";
import { CHART_THEMES } from "../../../apps/remotion/src/features/data-cards/chart-theme";
import { generateChoroplethSvg } from "../../../packages/svg-builder/src/charts/choropleth";
import { generateTrendPanelSvg, generateTrendSmallMultiplesSvg } from "../../../packages/svg-builder/src/charts/trend-panels";
import { parseKenzenkaBaseFigures } from "../../../packages/ops/src/open-data/lib/parse-settlement-card.mjs";
import { datasetDir } from "../../../config/datasets.mjs";
import { NATIONAL_AREA_CODE, PREFECTURE_COUNT, to2DigitPrefCode, to5DigitPrefCode } from "../../../packages/area/mirror/prefectures.cjs";
import { R2_PUBLIC_ORIGIN, statsR2Key } from "../../../packages/r2-storage/mirror/r2-keys.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const OUT = join(ROOT, "packages/product-factory/src/channels/kindle/manuscripts/K-S1-17");
const GENERATED_BY = ".claude/scripts/analysis/local-finance-book.ts";
const MUNICIPALITIES = 1741;
const YEARS = ["2022", "2023", "2024"] as const;
const REIWA: Record<string, string> = { "2022": "令和4年度", "2023": "令和5年度", "2024": "令和6年度" };
const CARD_PAGES: Record<string, string> = {
  "2022": "https://www.soumu.go.jp/iken/zaisei/card-23.html",
  "2023": "https://www.soumu.go.jp/iken/zaisei/card-24.html",
  "2024": "https://www.soumu.go.jp/iken/zaisei/card-25.html",
};
/** 早期健全化基準・財政再生基準 (総務省 https://www.soumu.go.jp/iken/zaisei/kenzenka/index3.html 2026-12-19 確認) */
const THRESHOLDS = {
  source: "総務省「早期健全化基準と財政再生基準」https://www.soumu.go.jp/iken/zaisei/kenzenka/index3.html（2026-12-19 確認）",
  realDeficitRatio: { municipalEarly: "財政規模に応じ11.25〜15％", municipalRebuild: "20％", prefectureEarly: "3.75％", prefectureRebuild: "5％" },
  consolidatedDeficitRatio: { municipalEarly: "財政規模に応じ16.25〜20％", municipalRebuild: "30％", prefectureEarly: "8.75％", prefectureRebuild: "15％" },
  realDebtServiceRatio: { early: 25, rebuild: 35 },
  futureBurdenRatio: { municipalEarly: 350, prefectureAndDesignatedCityEarly: 400, rebuild: "設けられていない" },
};
/** 本専用の入口。本の中のリンクはすべてここに集め、GA4 のページ単位で本からの流入を数える (クエリは使わない・URL 原則) */
const BOOK_BASE = "https://stats47.jp/book/zaisei";

type Row = {
  areaCode: string; prefName: string; name: string; municipalityType: string;
  fiscalStrengthIndex: number | null; currentBalanceRatio: number | null; realDebtServiceRatio: number | null;
  futureBurdenRatio: number | null; realBalanceRatio: number | null; realDeficitRatio: number | null; consolidatedDeficitRatio: number | null;
};
type Key = "fiscalStrengthIndex" | "currentBalanceRatio" | "realDebtServiceRatio" | "futureBurdenRatio" | "realBalanceRatio";
const KEYS: Key[] = ["fiscalStrengthIndex", "currentBalanceRatio", "realDebtServiceRatio", "futureBurdenRatio", "realBalanceRatio"];
const LABEL: Record<Key, string> = {
  fiscalStrengthIndex: "財政力指数", currentBalanceRatio: "経常収支比率", realDebtServiceRatio: "実質公債費比率",
  futureBurdenRatio: "将来負担比率", realBalanceRatio: "実質収支比率",
};

const arg = (flag: string) => { const i = process.argv.indexOf(flag); return i >= 0 ? process.argv[i + 1] : undefined; };
const round = (v: number, d = 2) => Number(v.toFixed(d));
const finite = (vs: (number | null)[]) => vs.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
function quantile(sorted: number[], p: number) {
  const at = (sorted.length - 1) * p, lo = Math.floor(at), hi = Math.ceil(at);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo);
}
const median = (vs: number[]) => (vs.length ? round(quantile([...vs].sort((a, b) => a - b), 0.5)) : null);
function stats(vs: number[]) {
  const s = [...vs].sort((a, b) => a - b);
  return { n: s.length, median: round(quantile(s, 0.5)), q1: round(quantile(s, 0.25)), q3: round(quantile(s, 0.75)), min: s[0], max: s.at(-1)! };
}
function pearson(pts: { x: number; y: number }[]) {
  const n = pts.length, mx = pts.reduce((t, p) => t + p.x, 0) / n, my = pts.reduce((t, p) => t + p.y, 0) / n;
  const sxy = pts.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0);
  const sxx = pts.reduce((t, p) => t + (p.x - mx) ** 2, 0), syy = pts.reduce((t, p) => t + (p.y - my) ** 2, 0);
  return round(sxy / Math.sqrt(sxx * syy), 2);
}
/** 順位相関 (スピアマン・同順位は平均順位) */
function spearman(pts: { x: number; y: number }[]) {
  const rank = (vs: number[]) => { const idx = vs.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]); const r = new Array<number>(vs.length);
    for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
  const rx = rank(pts.map((p) => p.x)), ry = rank(pts.map((p) => p.y));
  return pearson(rx.map((x, i) => ({ x, y: ry[i] })));
}
/** 団体名の末尾で市・特別区・町・村に分ける */
const kindOf = (r: Row) => (r.name.endsWith("市") ? "市" : r.name.endsWith("区") ? "特別区" : r.name.endsWith("町") ? "町" : "村");
/** 同じ型 = 市 (特別区を含む) か町村か × 市町村類型 */
const typeKey = (r: Row) => `${kindOf(r) === "町" || kindOf(r) === "村" ? "町村" : "市"}|${r.municipalityType}`;
const fmt = (v: number | null, d = 1) => (v === null ? "―" : v.toFixed(d));

async function main() {
const stageDir = arg("--stage-dir"), srcDir = arg("--src-dir");
if (!stageDir || !srcDir) throw Error("--stage-dir と --src-dir が要る");

const byYear = Object.fromEntries(YEARS.map((fy) => {
  const doc = JSON.parse(readFileSync(join(stageDir, `settlement-card-${fy}.json`), "utf8")) as { fiscalYear: string; rows: Row[] };
  if (doc.fiscalYear !== fy || doc.rows.length !== MUNICIPALITIES) throw Error(`${fy}: 年度か団体数が違う`);
  return [fy, doc.rows];
})) as Record<string, Row[]>;
const verification = JSON.parse(readFileSync(join(stageDir, "verification.json"), "utf8"));
if (verification.status !== "PASS") throw Error("取り込みの検査が PASS でない");
const latest = byYear["2024"];
const prev = new Map(byYear["2022"].map((r) => [r.areaCode, r]));

// ── 都道府県そのものの 2 比率: 基礎数値 ↔ 官報告示の概要 (47 団体とも一致しなければ止まる) ──
type Manifest = { files: { kind: string; fiscalYear: string; file: string; url: string; sha256: string }[] };
const manifest = JSON.parse(readFileSync(join(srcDir, "manifest.json"), "utf8")) as Manifest;
const prefBaseFile = manifest.files.find((f) => f.kind === "kenzenka-pref" && f.fiscalYear === "2024");
const gazetteFile = manifest.files.find((f) => f.kind === "gazette" && f.fiscalYear === "2024");
if (!prefBaseFile || !gazetteFile) throw Error("manifest に 2024 の kenzenka-pref と gazette が要る");
const prefBase = await parseKenzenkaBaseFigures(readFileSync(join(srcDir, prefBaseFile.file)));
if (prefBase.length !== PREFECTURE_COUNT) throw Error(`都道府県の基礎数値が ${prefBase.length} 団体`);
const ExcelJS = createRequire(join(ROOT, "package.json"))("exceljs");
const wb = new ExcelJS.Workbook();
await wb.xlsx.readFile(join(srcDir, gazetteFile.file));
const gz = wb.getWorksheet("健全化（都道府県）");
const plainV = (v: unknown) => (v && typeof v === "object" && "result" in (v as object) ? (v as { result: unknown }).result : v);
const num = (v: unknown) => { const p = plainV(v); return typeof p === "number" ? p : p === "-" || p === null || p === undefined ? null : Number(p); };
const gazette = new Map<string, { rdsr: number | null; fbr: number | null }>();
gz.eachRow((row: { getCell: (c: number) => { value: unknown } }) => {
  const name = String(plainV(row.getCell(3).value) ?? "").replace(/[\s\u3000]/g, "");
  if (prefBase.some((p) => p.prefName === name)) gazette.set(name, { rdsr: num(row.getCell(7).value), fbr: num(row.getCell(8).value) });
});
if (gazette.size !== PREFECTURE_COUNT) throw Error(`官報告示の概要の都道府県が ${gazette.size}`);
const prefOwn = prefBase.map((p) => {
  const g = gazette.get(p.prefName);
  if (!g || g.rdsr !== p.realDebtServiceRatio || g.fbr !== p.futureBurdenRatio) {
    throw Error(`${p.prefName}: 基礎数値 (${p.realDebtServiceRatio}/${p.futureBurdenRatio}) と官報告示の概要 (${g?.rdsr}/${g?.fbr}) が違う`);
  }
  return { prefCode: to2DigitPrefCode(p.areaCode), prefName: p.prefName, realDebtServiceRatio: p.realDebtServiceRatio, futureBurdenRatio: p.futureBurdenRatio, realDeficitRatio: p.realDeficitRatio, consolidatedDeficitRatio: p.consolidatedDeficitRatio };
});
const prefOwnStats = {
  realDebtServiceRatio: stats(finite(prefOwn.map((p) => p.realDebtServiceRatio))),
  futureBurdenRatio: stats(finite(prefOwn.map((p) => p.futureBurdenRatio))),
  realDeficitCount: prefOwn.filter((p) => p.realDeficitRatio !== null).length,
  consolidatedDeficitCount: prefOwn.filter((p) => p.consolidatedDeficitRatio !== null).length,
  atOrAboveEarlyRdsr: prefOwn.filter((p) => (p.realDebtServiceRatio ?? 0) >= 25).length,
  atOrAboveEarlyFbr: prefOwn.filter((p) => (p.futureBurdenRatio ?? 0) >= 400).length,
  rankingNote: "都道府県の値は位置を示すだけで、順位で良し悪しを言わない",
};

// ── 全国 ──
const national = Object.fromEntries(YEARS.map((fy) => [fy, Object.fromEntries(KEYS.map((k) => [k, stats(finite(byYear[fy].map((r) => r[k])))]))]));
const kinds = ["市", "特別区", "町", "村"];
const byKind = Object.fromEntries(kinds.map((k) => {
  const rows = latest.filter((r) => kindOf(r) === k);
  return [k, { count: rows.length, futureBurdenDash: rows.filter((r) => r.futureBurdenRatio === null).length,
    medians: Object.fromEntries(KEYS.map((key) => [key, median(finite(rows.map((r) => r[key])))])) }];
}));
const groupRows = new Map<string, Row[]>();
for (const r of latest) groupRows.set(typeKey(r), [...(groupRows.get(typeKey(r)) ?? []), r]);
const typeMedians = Object.fromEntries([...groupRows].map(([g, rows]) => [g, { count: rows.length,
  ...Object.fromEntries(KEYS.map((k) => [k, median(finite(rows.map((r) => r[k])))])) }]));
const aboveSameType = (r: Row, k: Key) => { const m = typeMedians[typeKey(r)][k] as number | null; return r[k] !== null && m !== null && (r[k] as number) > m; };
const cbrRose = (r: Row) => { const p = prev.get(r.areaCode); return p?.currentBalanceRatio != null && r.currentBalanceRatio != null && r.currentBalanceRatio > p.currentBalanceRatio; };
const nationalFacts = {
  municipalities: MUNICIPALITIES,
  byYear: national,
  cbrMedianTrend: YEARS.map((fy) => national[fy].currentBalanceRatio.median),
  cbrRose2022to2024: latest.filter(cbrRose).length,
  cbrAtOrAbove95: latest.filter((r) => (r.currentBalanceRatio ?? 0) >= 95).length,
  cbrAtOrAbove100: latest.filter((r) => (r.currentBalanceRatio ?? 0) >= 100).length,
  futureBurdenDash: latest.filter((r) => r.futureBurdenRatio === null).length,
  realDeficitCount: latest.filter((r) => r.realDeficitRatio !== null).length,
  consolidatedDeficitCount: latest.filter((r) => r.consolidatedDeficitRatio !== null).length,
  atOrAboveEarlyRdsr: latest.filter((r) => (r.realDebtServiceRatio ?? 0) >= 25).map((r) => `${r.prefName}${r.name}（${r.realDebtServiceRatio}％）`),
  atOrAboveEarlyFbr: latest.filter((r) => (r.futureBurdenRatio ?? 0) >= 350).length,
  correlationFsiCbr: Object.fromEntries(YEARS.map((fy) => [fy, pearson(byYear[fy].filter((r) => r.fiscalStrengthIndex !== null && r.currentBalanceRatio !== null).map((r) => ({ x: r.fiscalStrengthIndex!, y: r.currentBalanceRatio! })))])),
  spearmanFsiCbr2024: spearman(latest.map((r) => ({ x: r.fiscalStrengthIndex!, y: r.currentBalanceRatio! }))),
  fsiGroups2024: (() => {
    const q = national["2024"].fiscalStrengthIndex, b = [q.q1, q.median, q.q3];
    return [0, 1, 2, 3].map((g) => {
      const rows = latest.filter((r) => b.filter((x) => r.fiscalStrengthIndex! >= x).length === g);
      return { group: g + 1, bounds: b, count: rows.length, cbrRose2022to2024: rows.filter(cbrRose).length, cbrMedian: median(finite(rows.map((r) => r.currentBalanceRatio))) };
    });
  })(),
  byKind,
  typeGroups: typeMedians,
  typeGroupCount: groupRows.size,
  revisions: {
    description: "後年度の修正: 前の年度の値が、次の年度のカードの前年度欄で違う値になっていた件数 (団体×指標)。取り込みは止めず一覧に出す",
    counts: Object.fromEntries(Object.entries(verification.changes as Record<string, { revisions: unknown[] }>).map(([k, v]) => [k, v.revisions.length])),
  },
};

// ── 都道府県ごと ──
/** 著者の勤務先 (兵庫県) の要約は本人の確認が要る */
const HYOGO_AREA_CODE = "28000";
const prefCodes = [...new Set(latest.map((r) => to2DigitPrefCode(r.areaCode)))].sort();
const prefectures = prefCodes.map((code) => {
  const rows = latest.filter((r) => r.areaCode.startsWith(code));
  const vals = (k: Key) => finite(rows.map((r) => r[k]));
  const fsi = vals("fiscalStrengthIndex"), cbr = vals("currentBalanceRatio");
  const own = prefOwn.find((p) => p.prefCode === code)!;
  const types = new Map<string, number>();
  for (const r of rows) types.set(r.municipalityType, (types.get(r.municipalityType) ?? 0) + 1);
  const topTypes = [...types].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
  const pts = rows.filter((r) => r.fiscalStrengthIndex !== null && r.currentBalanceRatio !== null).map((r) => ({ x: r.fiscalStrengthIndex!, y: r.currentBalanceRatio! }));
  return {
    prefCode: code, prefName: rows[0].prefName, count: rows.length,
    kinds: Object.fromEntries(kinds.map((k) => [k, rows.filter((r) => kindOf(r) === k).length])),
    topTypes: topTypes.map(([t, n]) => ({ type: t, count: n })),
    medians: Object.fromEntries(KEYS.map((k) => [k, median(vals(k))])),
    fsiRange: [Math.min(...fsi), Math.max(...fsi)], cbrRange: [Math.min(...cbr), Math.max(...cbr)],
    cbrAtOrAbove95: cbr.filter((v) => v >= 95).length, cbrAtOrAbove100: cbr.filter((v) => v >= 100).length,
    futureBurdenDash: rows.filter((r) => r.futureBurdenRatio === null).length,
    futureBurdenValued: vals("futureBurdenRatio").length,
    aboveSameTypeMedian: Object.fromEntries((["fiscalStrengthIndex", "currentBalanceRatio", "realDebtServiceRatio"] as Key[]).map((k) => [k, rows.filter((r) => aboveSameType(r, k)).length])),
    cbrRose2022to2024: rows.filter(cbrRose).length,
    cbrMedian2022: median(finite(rows.map((r) => prev.get(r.areaCode)?.currentBalanceRatio ?? null))),
    correlationFsiCbr: pts.length >= 10 ? pearson(pts) : null,
    own: { realDebtServiceRatio: own.realDebtServiceRatio, futureBurdenRatio: own.futureBurdenRatio },
    needsOwnerReview: code === to2DigitPrefCode(HYOGO_AREA_CODE),
  };
});
const total = prefectures.reduce((t, p) => t + p.count, 0);
if (total !== MUNICIPALITIES || prefectures.length !== PREFECTURE_COUNT) throw Error("47 都道府県・1,741 団体にならない");

// ── 図 ──
const src = (years: string[]) => `総務省「${years.length > 1 ? `${REIWA[years[0]]}〜${REIWA[years.at(-1)!].replace("令和", "")}` : REIWA[years[0]]}市町村決算カード」`;
const W = [0.05, 0.95];
const spread = (label: string, vs: number[]) => { const s = [...vs].sort((a, b) => a - b);
  return { label, min: round(quantile(s, W[0])), q1: round(quantile(s, 0.25)), median: round(quantile(s, 0.5)), q3: round(quantile(s, 0.75)), max: round(quantile(s, W[1])) }; };
const whisker = "ひげは5〜95パーセンタイル";
const cbrOf = (rows: Row[]) => finite(rows.map((r) => r.currentBalanceRatio));
const figures: { name: string; caption: string; svg: string }[] = [];
const add = (name: string, caption: string, svg: string) => figures.push({ name, caption, svg });
const box = (c: GroupBoxplotChart) => renderGroupBoxplotChart(c, CHART_THEMES.light);
add("f1-cbr-by-year", "図1 経常収支比率の分布（令和4〜6年度）", box({ title: "経常収支比率の分布", meta: "全国1,741市区町村・単位：％", note: whisker, source: src([...YEARS]), decimals: 1,
  groups: YEARS.map((fy) => spread(REIWA[fy], cbrOf(byYear[fy]))) }));
add("f2-cbr-by-kind", "図2 市・特別区・町・村ごとの経常収支比率（令和6年度）", box({ title: "市・特別区・町・村ごとの経常収支比率", meta: "令和6年度・単位：％", note: whisker, source: src(["2024"]), decimals: 1,
  groups: kinds.map((k) => spread(`${k}（${byKind[k].count}団体）`, cbrOf(latest.filter((r) => kindOf(r) === k)))) }));
const dashChart: StackedChart = { title: "将来負担比率が「―」の団体の割合", meta: "令和6年度・全国1,741市区町村", source: src(["2024"]), normalized: true, unit: "団体", decimals: 0,
  groups: kinds.map((k) => `${k}（${byKind[k].count}団体）`),
  categories: [{ label: "「―」（比率が計算されない）", values: kinds.map((k) => byKind[k].futureBurdenDash) }, { label: "比率の値がある", values: kinds.map((k) => byKind[k].count - byKind[k].futureBurdenDash) }] };
add("f3-future-burden-dash", "図3 将来負担比率が「―」の団体の割合（令和6年度）", renderStackedChart(dashChart, CHART_THEMES.light));
const sc: ScatterChart = { title: "財政力指数と経常収支比率", meta: "令和6年度・全国1,741市区町村", source: src(["2024"]), level: "municipality", labelNames: [], namedOnly: true,
  xLabel: "財政力指数", yLabel: "経常収支比率（％）", points: latest.map((r) => ({ code: r.areaCode, name: `${r.prefName} ${r.name}`, x: r.fiscalStrengthIndex!, y: r.currentBalanceRatio! })) };
add("f4-fsi-vs-cbr", "図4 財政力指数と経常収支比率（令和6年度）", renderRelationshipScatterChart(sc, CHART_THEMES.light));
const bounds = [national["2024"].fiscalStrengthIndex.q1, national["2024"].fiscalStrengthIndex.median, national["2024"].fiscalStrengthIndex.q3];
const gOf = (v: number) => bounds.filter((b) => v >= b).length;
const gl = [`${bounds[0]}未満`, `${bounds[0]}以上${bounds[1]}未満`, `${bounds[1]}以上${bounds[2]}未満`, `${bounds[2]}以上`];
add("f5-cbr-by-fsi-group", "図5 財政力指数の区分ごとの経常収支比率（令和6年度）", box({ title: "財政力指数の区分ごとの経常収支比率", meta: "令和6年度・全国1,741市区町村・単位：％", note: whisker, source: src(["2024"]), decimals: 1,
  groups: [0, 1, 2, 3].map((g) => { const rows = latest.filter((r) => gOf(r.fiscalStrengthIndex!) === g); return spread(`財政力指数 ${gl[g]}（${rows.length}団体）`, cbrOf(rows)); }) }));
const prefSc: ScatterChart = { title: "都道府県の実質公債費比率と将来負担比率", meta: "令和6年度・47都道府県", source: "総務省「令和6年度 健全化判断比率の基礎数値（都道府県）」", level: "prefecture", labelNames: [], namedOnly: true,
  xLabel: "実質公債費比率（％）", yLabel: "将来負担比率（％）", points: prefOwn.map((p) => ({ code: to5DigitPrefCode(p.prefCode), name: p.prefName, x: p.realDebtServiceRatio!, y: p.futureBurdenRatio! })) };
add("f6-pref-rdsr-vs-fbr", "図6 都道府県の実質公債費比率と将来負担比率（令和6年度）", renderRelationshipScatterChart(prefSc, CHART_THEMES.light));
// タイル地図: 47都道府県を同じ大きさのマスで並べ、値で色を付ける。順位の一覧は出さない (良し悪しを言わない約束)
const tile = (name: string, caption: string, title: string, subtitle: string, unit: string, d: number, items: { code: string; name: string; value: number | null }[]) =>
  add(name, caption, generateChoroplethSvg(items.filter((x) => x.value !== null).map((x) => ({ code: x.code, name: x.name, value: x.value! })),
    { title, subtitle, unit, scheme: "Blues", showRankList: false, formatValue: (v) => v.toFixed(d), legendLabels: ["低い", "高い"] }));
const PREF_SRC = "総務省「令和6年度 健全化判断比率の基礎数値（都道府県）」";
tile("m1-fsi-median-map", "地図1 県内の市町村の財政力指数の中央値（令和6年度）", "県内の市町村の財政力指数（中央値）", `令和6年度・出典：${src(["2024"])}`, "", 2,
  prefectures.map((p) => ({ code: p.prefCode, name: p.prefName, value: p.medians.fiscalStrengthIndex })));
tile("m2-cbr-median-map", "地図2 県内の市町村の経常収支比率の中央値（令和6年度）", "県内の市町村の経常収支比率（中央値）", `令和6年度・単位：％・出典：${src(["2024"])}`, "%", 1,
  prefectures.map((p) => ({ code: p.prefCode, name: p.prefName, value: p.medians.currentBalanceRatio })));
tile("m3-pref-rdsr-map", "地図3 都道府県そのものの実質公債費比率（令和6年度）", "都道府県そのものの実質公債費比率", `令和6年度・単位：％・出典：${PREF_SRC}`, "%", 1,
  prefOwn.map((p) => ({ code: p.prefCode, name: p.prefName, value: p.realDebtServiceRatio })));
tile("m4-pref-fbr-map", "地図4 都道府県そのものの将来負担比率（令和6年度）", "都道府県そのものの将来負担比率", `令和6年度・単位：％・出典：${PREF_SRC}`, "%", 1,
  prefOwn.map((p) => ({ code: p.prefCode, name: p.prefName, value: p.futureBurdenRatio })));
mkdirSync(join(OUT, "figures"), { recursive: true });
for (const f of figures) writeFileSync(join(OUT, "figures", `${f.name}.svg`), f.svg);

// ── 推移 (2011〜2024年度) ──
// 2022年度までは社会・人口統計体系 (サイトの観測値 R2 app/stats)、2023・2024年度は決算カード。
// 2022年度で両者が全団体一致することを取り込みの検査が確かめている (verification.publishedCompared)。ここでも数え直す。
// 県そのものは 2019年度まで社会・人口統計体系、2020〜2024年度は総務省の都道府県決算カード (サイトの finance-cards.json)。
// 2023・2024年度の県の2比率は健全化判断比率の基礎数値と照らし、1県でも違えば止まる。
const T_FROM = 2011, T_TO = 2024, T_YEARS = Array.from({ length: T_TO - T_FROM + 1 }, (_, i) => T_FROM + i);
const SPECIAL_WARD = (c: string) => c >= "13101" && c <= "13123";
const cardCodes = new Set(latest.map((r) => r.areaCode));
type StatRow = { areaCode: string; yearCode: string; value: number | null };
const r2 = async (key: string, kind: "values" | "cities") => {
  const res = await fetch(`${R2_PUBLIC_ORIGIN}/${statsR2Key(key, kind === "cities" ? "city" : "prefecture")}`);
  if (!res.ok) throw Error(`${key}/${kind}: HTTP ${res.status}`);
  const j = await res.json() as StatRow[] | { rows: StatRow[] };
  return Array.isArray(j) ? j : j.rows;
};
const T_METRICS = [
  { field: "fiscalStrengthIndex", cityKey: "fiscal-strength-index", prefKey: "fiscal-strength-index-prefecture", prefField: "fiscalIndex", title: "財政力指数", unit: "指数", d: 2, excludeWards: true },
  { field: "currentBalanceRatio", cityKey: "current-balance-ratio-city", prefKey: "current-balance-ratio", prefField: "currentBalanceRatio", title: "経常収支比率", unit: "％", d: 1, excludeWards: false },
  { field: "realDebtServiceRatio", cityKey: "real-public-debt-service-ratio-city", prefKey: "real-public-debt-service-ratio", prefField: "debtServiceRatio", title: "実質公債費比率", unit: "％", d: 1, excludeWards: false },
  { field: "futureBurdenRatio", cityKey: "future-burden-ratio-city", prefKey: "future-burden-ratio", prefField: "futureBurdenRatio", title: "将来負担比率", unit: "％", d: 1, excludeWards: false },
] as const;
// 市町村の値: metric → 年 → 団体コード → 値 (null は「―」)
const cityVals: Record<string, Map<number, Map<string, number | null>>> = {};
const cityCount: Record<string, Record<number, number>> = {};
for (const m of T_METRICS) {
  const rows = await r2(m.cityKey, "cities");
  const by = new Map<number, Map<string, number | null>>();
  for (const r of rows) {
    const y = Number(r.yearCode);
    if (y < T_FROM || y > 2022 || !cardCodes.has(r.areaCode) || (m.excludeWards && SPECIAL_WARD(r.areaCode))) continue;
    if (!by.has(y)) by.set(y, new Map());
    by.get(y)!.set(r.areaCode, r.value);
  }
  let mismatch = 0;
  for (const c of byYear["2022"]) {
    if (!by.get(2022)!.has(c.areaCode)) continue;
    const a = by.get(2022)!.get(c.areaCode) ?? null, b = (c as Record<string, unknown>)[m.field] as number | null;
    if (!(a === b || (a !== null && b !== null && Math.abs(a - b) < 1e-9))) mismatch++;
  }
  if (mismatch) throw Error(`${m.cityKey}: 2022年度で社会・人口統計体系と決算カードが ${mismatch} 団体違う`);
  for (const fy of ["2023", "2024"]) {
    const mm = new Map<string, number | null>();
    for (const c of byYear[fy]) if (!(m.excludeWards && SPECIAL_WARD(c.areaCode))) mm.set(c.areaCode, (c as Record<string, unknown>)[m.field] as number | null);
    by.set(Number(fy), mm);
  }
  cityVals[m.field] = by;
  cityCount[m.field] = Object.fromEntries(T_YEARS.map((y) => [y, by.get(y)?.size ?? 0]));
}
const med = (vs: number[]) => (vs.length ? quantile([...vs].sort((a, b) => a - b), 0.5) : null);
const cityMedian = (field: string, y: number, pref?: string) => {
  const vs: number[] = [];
  for (const [code, v] of cityVals[field].get(y) ?? []) if ((!pref || code.startsWith(pref)) && v !== null) vs.push(v);
  return med(vs);
};
const dashShare = (y: number, pref?: string) => {
  let n = 0, dash = 0;
  for (const [code, v] of cityVals.futureBurdenRatio.get(y) ?? []) if (!pref || code.startsWith(pref)) { n++; if (v === null) dash++; }
  return n ? (dash / n) * 100 : null;
};
// 県そのもの
const fc = JSON.parse(readFileSync(join(ROOT, "apps/web/src/features/local-finance-dashboard/data/finance-cards.json"), "utf8")) as Record<string, { name: string; years: Record<string, Record<string, number | null>> }>;
const pref2023File = manifest.files.find((f) => f.kind === "kenzenka-pref" && f.fiscalYear === "2023");
if (!pref2023File) throw Error("manifest に 2023 の kenzenka-pref が要る");
const pref2023 = await parseKenzenkaBaseFigures(readFileSync(join(srcDir, pref2023File.file)));
for (const [fy, base] of [["2023", pref2023], ["2024", prefBase]] as const) for (const p of base) {
  const c = fc[to2DigitPrefCode(p.areaCode)]?.years?.[fy];
  if (!c || c.debtServiceRatio !== p.realDebtServiceRatio || c.futureBurdenRatio !== p.futureBurdenRatio) throw Error(`${p.prefName} ${fy}: 県の決算カード (${c?.debtServiceRatio}/${c?.futureBurdenRatio}) と基礎数値 (${p.realDebtServiceRatio}/${p.futureBurdenRatio}) が違う`);
}
const prefSeries: Record<string, Map<string, Map<number, number | null>>> = {};
for (const m of T_METRICS) {
  const rows = await r2(m.prefKey, "values");
  const by = new Map<string, Map<number, number | null>>();
  for (const r of rows) {
    const y = Number(r.yearCode), pc = to2DigitPrefCode(r.areaCode);
    if (r.areaCode === NATIONAL_AREA_CODE || y < T_FROM || y > 2019) continue;
    if (!by.has(pc)) by.set(pc, new Map());
    by.get(pc)!.set(y, r.value);
  }
  for (const [pc, doc] of Object.entries(fc)) for (let y = 2020; y <= T_TO; y++) {
    if (!by.has(pc)) by.set(pc, new Map());
    by.get(pc)!.set(y, doc.years[String(y)]?.[m.prefField] ?? null);
  }
  if (by.size !== PREFECTURE_COUNT) throw Error(`${m.prefKey}: 県の数が ${by.size}`);
  prefSeries[m.field] = by;
}
const rd = (v: number | null, d: number) => (v === null ? null : round(v, d));
const pts = (f: (y: number) => number | null, d: number) => T_YEARS.map((year) => ({ year, value: rd(f(year), d) }));
const T_SRC_CITY = "出典：2011〜2022年度は総務省統計局「社会・人口統計体系」、2023・2024年度は総務省「市町村決算カード」から作成";
const T_SRC_PREF = "出典：2011〜2019年度は総務省統計局「社会・人口統計体系」、2020〜2024年度は総務省「都道府県決算カード」から作成";
const trendFigs: { name: string; caption: string; svg: string; src?: string }[] = [];
const natMed = Object.fromEntries(T_METRICS.map((m) => [m.field, pts((y) => cityMedian(m.field, y), m.d)]));
const natDash = pts((y) => dashShare(y), 1);
const small = (name: string, caption: string, title: string, unit: string, d: number, primaryLabel: string, refLabel: string, prim: (pc: string) => { year: number; value: number | null }[], ref: { year: number; value: number | null }[], src: string, note?: string) =>
  trendFigs.push({ name, caption, src, svg: generateTrendSmallMultiplesSvg(prefectures.map((p) => ({ areaCode: to5DigitPrefCode(p.prefCode), series: [
    { label: refLabel, role: "reference" as const, points: ref }, { label: primaryLabel, role: "primary" as const, points: prim(p.prefCode) }] })),
  { title, subtitle: `${T_FROM}〜${T_TO}年度・${unit === "指数" ? "指数" : `単位：${unit}`}`, unit, decimals: d, note, yearSuffix: "年度" }) });
for (const m of T_METRICS.filter((x) => x.field !== "futureBurdenRatio")) {
  small(`s-${m.cityKey}`, `図 県内の市町村の${m.title}の中央値の推移（${T_FROM}〜${T_TO}年度）`, `県内の市町村の${m.title}（中央値）`, m.unit, m.d, "県内の市町村の中央値", "全国の市町村の中央値",
    (pc) => pts((y) => cityMedian(m.field, y, pc), m.d), natMed[m.field], T_SRC_CITY, m.excludeWards ? "東京都の特別区は財政力指数の対象に入れていない" : undefined);
}
small("s-future-burden-dash", `図 将来負担比率が「―」の市町村の割合の推移（${T_FROM}〜${T_TO}年度）`, "将来負担比率が「―」の市町村の割合", "％", 0, "県内の割合", "全国の割合",
  (pc) => pts((y) => dashShare(y, pc), 1), natDash, T_SRC_CITY, "「―」は、将来負担額より充当できる財源等が多く、比率が計算されない団体");
const prefMedian = (field: string) => pts((y) => med(finite([...prefSeries[field].values()].map((s) => s.get(y) ?? null))), 1);
for (const m of T_METRICS.filter((x) => x.field === "realDebtServiceRatio" || x.field === "futureBurdenRatio")) {
  small(`s-pref-${m.prefKey}`, `図 都道府県そのものの${m.title}の推移（${T_FROM}〜${T_TO}年度）`, `都道府県そのものの${m.title}`, m.unit, m.d, "県そのもの", "47都道府県の中央値",
    (pc) => pts((y) => prefSeries[m.field].get(pc)?.get(y) ?? null, m.d), prefMedian(m.field), T_SRC_PREF);
}
for (const p of prefectures) {
  const pc = p.prefCode;
  const panel = (m: (typeof T_METRICS)[number]) => ({ title: m.title, unit: m.unit, decimals: m.d,
    thresholdLines: m.field === "realDebtServiceRatio" ? [{ value: 25, label: "早期健全化基準 25%" }] : undefined,
    series: [
      { label: "全国の市町村の中央値", role: "reference" as const, points: natMed[m.field] },
      { label: "県そのもの（県の会計）", role: "secondary" as const, points: pts((y) => prefSeries[m.field].get(pc)?.get(y) ?? null, m.d) },
      { label: "県内の市町村の中央値", role: "primary" as const, points: pts((y) => cityMedian(m.field, y, pc), m.d) }] });
  const dash = { title: "将来負担比率が「―」の市町村の割合", unit: "％", decimals: 0, series: [
    { label: "全国の市町村の中央値", role: "reference" as const, points: natDash },
    { label: "県内の市町村の中央値", role: "primary" as const, points: pts((y) => dashShare(y, pc), 1) }] };
  trendFigs.push({ name: `t${pc}`, caption: `${p.prefName}の4つの値の推移（${T_FROM}〜${T_TO}年度）`, svg: generateTrendPanelSvg(
    { areaCode: to5DigitPrefCode(pc), panels: [panel(T_METRICS[0]), panel(T_METRICS[1]), panel(T_METRICS[2]), dash] },
    { title: `${p.prefName}の4つの値の推移`, subtitle: `${T_FROM}〜${T_TO}年度・「―」の割合の灰色の線は全国の割合` }) });
}
for (const f of trendFigs) writeFileSync(join(OUT, "figures", `${f.name}.svg`), f.svg);
const vals = (s: { value: number | null }[]) => s.map((x) => x.value);
const trendFacts = {
  years: T_YEARS,
  note: "各系列は years と同じ順の値。null は値なし (将来負担比率の「―」の割合を除き、その年度に値のある団体が無い)",
  cityCount,
  national: { ...Object.fromEntries(T_METRICS.filter((m) => m.field !== "futureBurdenRatio").map((m) => [m.field, vals(natMed[m.field])])), futureBurdenDashShare: vals(natDash) },
  prefectureOwnMedian: { realDebtServiceRatio: vals(prefMedian("realDebtServiceRatio")), futureBurdenRatio: vals(prefMedian("futureBurdenRatio")) },
  prefectures: Object.fromEntries(prefectures.map((p) => [p.prefCode, {
    ...Object.fromEntries(T_METRICS.filter((m) => m.field !== "futureBurdenRatio").map((m) => [m.field, vals(pts((y) => cityMedian(m.field, y, p.prefCode), m.d))])),
    futureBurdenDashShare: vals(pts((y) => dashShare(y, p.prefCode), 1)),
    own: Object.fromEntries(T_METRICS.map((m) => [m.field, vals(pts((y) => prefSeries[m.field].get(p.prefCode)?.get(y) ?? null, m.d))])),
  }])),
  sources: { city: T_SRC_CITY, prefecture: T_SRC_PREF, r2Read: "サイトの観測値 (r2-keys.mjs の statsR2Key: 市区町村は city・都道府県は prefecture)", checks: "2022年度の市町村は社会・人口統計体系と決算カードが全団体一致。2023・2024年度の県の2比率は県の決算カードと健全化判断比率の基礎数値が47県とも一致" },
};
const trendTxt = (s: { year: number; value: number | null }[], d: number, u = "") => `${s[0].year}年度の${s[0].value?.toFixed(d) ?? "―"}${u}から${s.at(-1)!.year}年度の${s.at(-1)!.value?.toFixed(d) ?? "―"}${u}へ`;
const trendLines = [
  "# 第10章 2011年度からの推移",
  "",
  `第9章では令和4年度から令和6年度までの3年分を見ました。この章では、${T_FROM}年度から${T_TO}年度までの${T_YEARS.length}年分を並べます。${T_FROM}年度は、将来負担比率を含む4つの値がそろう最初の年度です。`,
  "",
  "2022年度までは総務省統計局「社会・人口統計体系」、2023年度と2024年度は総務省「市町村決算カード」の値です。2つの出典の値は、2022年度で全国の団体とも一致することを確かめてからつなぎました。各年度の中央値は、その年度に値のある団体から求めています。東京都の特別区は財政力指数の対象に入れていません。",
  "",
  "この章も、動きを数字で記録するだけで、動きの理由は扱いません。線の上がり下がりは、それだけで良い・悪いを示すものではありません。",
  "",
  "## 全国の市町村の中央値",
  "",
  `全国の市町村の中央値は、財政力指数が${trendTxt(natMed.fiscalStrengthIndex, 2)}、経常収支比率が${trendTxt(natMed.currentBalanceRatio, 1, "％")}、実質公債費比率が${trendTxt(natMed.realDebtServiceRatio, 1, "％")}と動きました。将来負担比率が「―」の団体の割合は、${trendTxt(natDash, 1, "％")}と動きました。`,
  "",
  ...trendFigs.filter((f) => f.name.startsWith("s-")).flatMap((f) => [`![${f.caption}](figures/${f.name}.svg)`, "", `<book-note>${f.src}</book-note>`, ""]),
  "県ごとの4つの値の推移は、第12章の各県の表のすぐ後に図で載せています。",
  "",
];
writeFileSync(join(OUT, "09b-trends.md"), trendLines.join("\n"));

// ── 都道府県の要約 (データの部分は機械が作る。解説欄は人が書く) ──
const nat = national["2024"];
const lines: string[] = [
  "# 第12章 都道府県ごとの要約（47都道府県）",
  "",
  `この章は、47都道府県のそれぞれについて、県内の市町村の5つの比率と、県そのものの2つの比率を1つの表にまとめたものです。表の数字はすべて総務省「令和6年度市町村決算カード」と「令和6年度 健全化判断比率の基礎数値」から作りました。全国の中央値は、財政力指数${nat.fiscalStrengthIndex.median}、経常収支比率${nat.currentBalanceRatio.median}％、実質公債費比率${nat.realDebtServiceRatio.median}％、将来負担比率（値のある団体）${nat.futureBurdenRatio.median}％、実質収支比率${nat.realBalanceRatio.median}％です。都道府県そのものの中央値は、実質公債費比率${prefOwnStats.realDebtServiceRatio.median}％、将来負担比率${prefOwnStats.futureBurdenRatio.median}％です。`,
  "",
  "「同じ型の全国の中央値より高い団体」は、市（特別区を含む）か町村かと、市町村類型の組み合わせごとに全国の中央値を取り、県内の各団体と比べて数えたものです。財政力指数は高いほど自前の財源の割合が大きく、経常収支比率と実質公債費比率は高いほど毎年の決まった支出や借金の返済の割合が大きいことを表します。どちらの向きも、それだけで良い・悪いを決めるものではありません。",
  "",
  "表の後の「解説欄」は、その県の議員や住民が自分の県の事情を書き込むための欄です。本書では数字の位置を示すところまでにとどめ、理由の説明はしていません。県内の市町村ごとの値は、表の下の短いURLから入口ページを開き、自分の町のページで確かめてください。",
  "",  "## 47都道府県を地図で見る",
  "",
  "県ごとの表に入る前に、4つの値を地図で並べます。地図は47都道府県を同じ大きさのマスで並べたもので、色が濃いほど値が大きいことを表します。色の濃さは値の大小を示すだけで、良い・悪いを示すものではありません。地図1と地図2は県内の市町村の中央値、地図3と地図4は都道府県そのものの値です。",
  "",
  ...figures.filter((f) => f.name.startsWith("m")).flatMap((f) => [`![${f.caption}](figures/${f.name}.svg)`, ""]),
];
const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}％`;
for (const p of prefectures) {
  const kindText = kinds.filter((k) => p.kinds[k] > 0).map((k) => `${k}${p.kinds[k]}`).join("・");
  lines.push(`## ${p.prefName}${p.needsOwnerReview ? "【本人の確認が要る】" : ""}`, "");
  lines.push(
    "| 項目 | この県 | 全国 |",
    "|---|---|---|",
    `| 団体の数 | ${p.count}（${kindText}） | 1,741 |`,
    `| 多い類型 | ${p.topTypes.map((t) => `${t.type}（${t.count}団体）`).join("、")} | ― |`,
    `| 財政力指数の中央値（最小〜最大） | ${fmt(p.medians.fiscalStrengthIndex, 2)}（${p.fsiRange[0].toFixed(2)}〜${p.fsiRange[1].toFixed(2)}） | ${nat.fiscalStrengthIndex.median} |`,
    `| 経常収支比率の中央値（最小〜最大） | ${fmt(p.medians.currentBalanceRatio)}％（${p.cbrRange[0].toFixed(1)}〜${p.cbrRange[1].toFixed(1)}） | ${nat.currentBalanceRatio.median}％ |`,
    `| 経常収支比率95％以上の団体 | ${p.cbrAtOrAbove95}（${pct(p.cbrAtOrAbove95, p.count)}） | ${nationalFacts.cbrAtOrAbove95}（${pct(nationalFacts.cbrAtOrAbove95, MUNICIPALITIES)}） |`,
    `| 実質公債費比率の中央値 | ${fmt(p.medians.realDebtServiceRatio)}％ | ${nat.realDebtServiceRatio.median}％ |`,
    `| 将来負担比率の中央値（値のある団体） | ${p.futureBurdenValued ? `${fmt(p.medians.futureBurdenRatio)}％（${p.futureBurdenValued}団体）` : "―（全団体が「―」）"} | ${nat.futureBurdenRatio.median}％ |`,
    `| 将来負担比率が「―」の団体 | ${p.futureBurdenDash}（${pct(p.futureBurdenDash, p.count)}） | ${nationalFacts.futureBurdenDash}（${pct(nationalFacts.futureBurdenDash, MUNICIPALITIES)}） |`,
    `| 同じ型の全国の中央値より高い団体（財政力指数・経常収支比率・実質公債費比率） | ${p.aboveSameTypeMedian.fiscalStrengthIndex}・${p.aboveSameTypeMedian.currentBalanceRatio}・${p.aboveSameTypeMedian.realDebtServiceRatio} | ― |`,
    `| 経常収支比率の中央値の動き（令和4→6年度） | ${fmt(p.cbrMedian2022)}％→${fmt(p.medians.currentBalanceRatio)}％（上がった団体${p.cbrRose2022to2024}） | ${nationalFacts.cbrMedianTrend[0]}％→${nationalFacts.cbrMedianTrend[2]}％ |`,
    `| 県そのものの実質公債費比率・将来負担比率 | ${fmt(p.own.realDebtServiceRatio)}％・${fmt(p.own.futureBurdenRatio)}％ | 都道府県の中央値 ${fmt(prefOwnStats.realDebtServiceRatio.median)}％・${fmt(prefOwnStats.futureBurdenRatio.median)}％ |`,
    "",
    `<book-note>出典：総務省「令和4・6年度市町村決算カード」「令和6年度 健全化判断比率の基礎数値」から作成</book-note>`,
    "",
    `![${p.prefName}の4つの値の推移（${T_FROM}〜${T_TO}年度）](figures/t${p.prefCode}.svg)`,
    "",
    `<book-note>図の出典：2011〜2022年度は総務省統計局「社会・人口統計体系」、2023・2024年度は総務省「市町村決算カード」。県そのものの値は2020年度から総務省「都道府県決算カード」</book-note>`,
    "",
    `自分の町の数字を見る：stats47.jp/book/zaisei/p${p.prefCode}`,
    "",
    `解説欄（人が書く）：${p.needsOwnerReview ? "書き手の勤め先の県のため、数字の位置を示すまでにし、解説は書かない。" : "未記入"}`,
    "",
  );
}
writeFileSync(join(OUT, "11-prefectures.md"), lines.join("\n"));

// ── 導線 ──
const SITE: string = createRequire(import.meta.url)("../../../packages/types/mirror/site-config.cjs").SITE_ORIGIN;
const chapterLinks = [
  { path: "1", chapter: "第1章 決算カードとは何か", to: [{ label: "全国の市区町村の財政を比べる", url: `${SITE}/municipalities/themes/local-finance` }, { label: "決算カードの5つの数字の読み方（記事）", url: `${SITE}/blog/settlement-card-five-numbers-municipal` }] },
  { path: "2", chapter: "第2章 カードの見方", to: [{ label: "自分の町の財政のページ", url: `${SITE}/areas/<県コード>000/cities/<市区町村コード>/local-finance` }] },
  { path: "3", chapter: "第3章 財政力指数", to: [{ label: "財政力指数（市区町村）", url: `${SITE}/municipalities/ranking/fiscal-strength-index` }] },
  { path: "4", chapter: "第4章 経常収支比率", to: [{ label: "経常収支比率（市区町村）", url: `${SITE}/municipalities/ranking/current-balance-ratio-city` }] },
  { path: "5", chapter: "第5章 健全化判断比率と基準", to: [{ label: "実質公債費比率（市区町村）", url: `${SITE}/municipalities/ranking/real-public-debt-service-ratio-city` }, { label: "将来負担比率（市区町村）", url: `${SITE}/municipalities/ranking/future-burden-ratio-city` }, { label: "実質収支比率（市区町村）", url: `${SITE}/municipalities/ranking/real-balance-ratio-city` }] },
  { path: "6", chapter: "第6章 読み違えやすい点", to: [{ label: "将来負担比率（市区町村）", url: `${SITE}/municipalities/ranking/future-burden-ratio-city` }] },
  { path: "7", chapter: "第7章 同じ型のまちと比べる", to: [{ label: "自分の町の財政のページ", url: `${SITE}/areas/<県コード>000/cities/<市区町村コード>/local-finance` }] },
  { path: "8", chapter: "第8章 2つの比率は別物", to: [{ label: "財政力指数と経常収支比率（記事）", url: `${SITE}/blog/fiscal-strength-vs-current-balance-municipal` }] },
  { path: "9", chapter: "第9章 全国の3年間の動き", to: [{ label: "経常収支比率（市区町村）", url: `${SITE}/municipalities/ranking/current-balance-ratio-city` }] },
  { path: "10", chapter: "第10章 2011年度からの推移", to: [{ label: "財政力指数（市区町村）", url: `${SITE}/municipalities/ranking/fiscal-strength-index` }, { label: "経常収支比率（市区町村）", url: `${SITE}/municipalities/ranking/current-balance-ratio-city` }] },
  { path: "11", chapter: "第11章 県そのものの財政", to: [{ label: "都道府県の実質公債費比率", url: `${SITE}/ranking/real-public-debt-service-ratio` }, { label: "都道府県の将来負担比率", url: `${SITE}/ranking/future-burden-ratio` }] },
  { path: "12", chapter: "第12章 都道府県ごとの要約", to: [{ label: "県のページ（県内の市町村の財政）", url: `${SITE}/areas/<県コード>000/local-finance` }] },
  { path: "13", chapter: "第13章 県の読み方の例", to: [{ label: "県のページ（県内の市町村の財政）", url: `${SITE}/areas/<県コード>000/local-finance` }] },
  { path: "14", chapter: "第14章 自分のまちのカードを読む手順", to: [{ label: "自分の町の財政のページ", url: `${SITE}/areas/<県コード>000/cities/<市区町村コード>/local-finance` }, { label: "総務省 市町村決算カード（原本）", url: CARD_PAGES["2024"] }] },
];
const prefLinks = prefectures.map((p) => ({ path: `p${p.prefCode}`, prefName: p.prefName, to: [{ label: `${p.prefName}の市町村の財政`, url: `${SITE}/areas/${to5DigitPrefCode(p.prefCode)}/local-finance` }] }));
writeFileSync(join(OUT, "links.json"), `${JSON.stringify({
  generatedBy: GENERATED_BY,
  base: BOOK_BASE,
  shortForm: "stats47.jp/book/zaisei/<章番号|p県コード>",
  measurement: "本の中のリンクとQRはすべて /book/zaisei/ の下に向ける。GA4 のページの閲覧数（/book/zaisei/ で始まるパス）が本からの流入の数になる。クエリ文字列は使わない（URL 原則）",
  status: "案（入口ページは未公開。公開はオーナーの承認が要る）",
  chapters: chapterLinks, prefectures: prefLinks,
}, null, 2)}\n`);

// ── QR (ペーパーバック用) ──
const qrModule = arg("--qr-module");
if (qrModule) {
  const QR = createRequire(join(qrModule, "package.json"))("qrcode");
  mkdirSync(join(OUT, "qr"), { recursive: true });
  for (const p of [{ path: "" }, ...chapterLinks.map((c) => ({ path: c.path }))]) {
    const url = p.path ? `${BOOK_BASE}/${p.path}` : BOOK_BASE;
    const svg = await QR.toString(url, { type: "svg", errorCorrectionLevel: "M", margin: 4 });
    writeFileSync(join(OUT, "qr", `${p.path || "top"}.svg`), svg);
  }
}

// ── facts ──
mkdirSync(join(OUT, "data"), { recursive: true });
writeFileSync(join(OUT, "data", "facts.json"), `${JSON.stringify({
  generatedBy: GENERATED_BY,
  note: `本文に書く数字はこのファイルの値だけ。照合の記録は ${datasetDir("business.analyses")}/2026-12-18-local-finance-verification.md`,
  sources: {
    cards: YEARS.map((fy) => ({ name: `総務省「${REIWA[fy]}市町村決算カード」`, url: CARD_PAGES[fy] })),
    prefectureBase: { name: "総務省「令和6年度 健全化判断比率の基礎数値（都道府県）」", url: prefBaseFile.url, sha256: prefBaseFile.sha256 },
    gazette: { name: "総務省「令和6年度決算に基づく健全化判断比率・資金不足比率の概要」", url: gazetteFile.url, sha256: gazetteFile.sha256, checked: "都道府県の実質公債費比率・将来負担比率が基礎数値と47団体とも一致" },
    thresholds: THRESHOLDS.source,
    definitions: "総務省「指標の説明」https://www.soumu.go.jp/main_content/000391565.pdf（財政力指数は基準財政収入額÷基準財政需要額の過去3年間の平均値。2026-12-19 確認）",
    license: "公共データ利用規約 1.0（https://www.soumu.go.jp/menu_kyotsuu/policy/tyosaku.html）。出典と加工の旨を書く",
    inputs: verification.inputs.length,
  },
  thresholds: THRESHOLDS,
  national: nationalFacts,
  prefectureOwn: { stats: prefOwnStats, values: prefOwn },
  prefectures,
  trends: trendFacts,
  figures: [...figures, ...trendFigs].map((f) => ({ file: `figures/${f.name}.svg`, caption: f.caption })),
}, null, 2)}\n`);
console.log(`facts・図${figures.length + trendFigs.length}枚・47県の要約・導線を ${OUT} に書いた`);
}

main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; });
