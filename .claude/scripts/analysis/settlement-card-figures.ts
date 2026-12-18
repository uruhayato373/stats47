#!/usr/bin/env tsx
/**
 * 決算カードの入口の記事 2 本 (#1389) の図を、総務省「市町村決算カード」の照合済みの値から作る。
 *
 *   # 1) 図のデータを作る (取り込みの検査を通した年度別の JSON から)
 *   node packages/ops/src/open-data/ingest-settlement-card.mjs --src-dir <原本> --stage-dir <stage>
 *   npx tsx .claude/scripts/analysis/settlement-card-figures.ts --stage-dir <stage>
 *   # 2) 図だけを描き直す (data/*.json があれば原本は要らない)
 *   npx tsx .claude/scripts/analysis/settlement-card-figures.ts
 *
 * 市区町村 1,741 団体の散布図と箱ひげは 47 都道府県の汎用の描き直し (generate-article-charts.ts) では描けないので、
 * 分析の図の置き場 (.claude/scripts/analysis/) に置き、generatedBy で一括の描き直しの対象から外す。
 * 図は特定の団体を名指ししない (散布図の点に名前を出さず、順位も付けない)。
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { renderStackedChart, type StackedChart } from "../../../apps/admin/lib/template-composition-stacked";
import { renderGroupBoxplotChart, type GroupBoxplotChart } from "../../../apps/admin/lib/template-group-boxplot";
import { renderRelationshipScatterChart, type ScatterChart } from "../../../apps/admin/lib/template-relationship-scatter";
import { CHART_THEMES, type ChartTheme } from "../../../apps/remotion/src/features/data-cards/chart-theme";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const GENERATED_BY = ".claude/scripts/analysis/settlement-card-figures.ts";
const RESTORE = `npx tsx ${GENERATED_BY}`;
const MUNICIPALITIES = 1741;
const CARD_PAGES: Record<string, string> = {
  "2022": "https://www.soumu.go.jp/iken/zaisei/card-23.html",
  "2023": "https://www.soumu.go.jp/iken/zaisei/card-24.html",
  "2024": "https://www.soumu.go.jp/iken/zaisei/card-25.html",
};
const REIWA: Record<string, string> = { "2022": "令和4年度", "2023": "令和5年度", "2024": "令和6年度" };
/** 財政力指数の全国の四分位 (令和6年度・小数 2 桁の公表値)。記事の 4 区分と同じ境界 */
const FSI_BOUNDS = [0.27, 0.44, 0.66];
const FSI_GROUP_COUNTS = [422, 436, 441, 442];
/** 箱ひげのひげの端。極端な少数の団体で軸が伸びないよう 5〜95 パーセンタイルにする */
const WHISKER = [0.05, 0.95];

type Row = { areaCode: string; prefName: string; name: string; fiscalStrengthIndex: number | null; currentBalanceRatio: number | null; futureBurdenRatio: number | null };
type Figure =
  | { slug: string; name: string; kind: "boxplot"; chart: GroupBoxplotChart; years: string[] }
  | { slug: string; name: string; kind: "stacked"; chart: StackedChart; years: string[] }
  | { slug: string; name: string; kind: "scatter"; chart: ScatterChart; years: string[] };

const arg = (flag: string) => {
  const i = process.argv.indexOf(flag);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const dataDir = (slug: string) => join(ROOT, "contents/blog", slug, "data");
const writeJson = (path: string, value: unknown) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const round = (v: number, digits = 2) => Number(v.toFixed(digits));

/** 線形補間の分位点 (小さい順に並べた値の (n-1)p 番目)。中央値は偶数個なら真ん中 2 つの平均になる */
function quantile(sorted: number[], p: number) {
  const at = (sorted.length - 1) * p, lo = Math.floor(at), hi = Math.ceil(at);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo);
}
function spread(label: string, values: number[]) {
  const s = [...values].sort((a, b) => a - b);
  return { label, min: round(quantile(s, WHISKER[0])), q1: round(quantile(s, 0.25)), median: round(quantile(s, 0.5)), q3: round(quantile(s, 0.75)), max: round(quantile(s, WHISKER[1])) };
}
/** 散布図の点の相関係数 (ピアソン) */
function pearson(points: { x: number; y: number }[]) {
  const n = points.length, mx = points.reduce((t, p) => t + p.x, 0) / n, my = points.reduce((t, p) => t + p.y, 0) / n;
  const sxy = points.reduce((t, p) => t + (p.x - mx) * (p.y - my), 0);
  const sxx = points.reduce((t, p) => t + (p.x - mx) ** 2, 0), syy = points.reduce((t, p) => t + (p.y - my) ** 2, 0);
  return sxy / Math.sqrt(sxx * syy);
}
const finite = (values: (number | null)[]) => values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
const sourceLine = (years: string[]) => `総務省「${years.length > 1 ? `${REIWA[years[0]]}〜${REIWA[years.at(-1)!].replace("令和", "")}` : REIWA[years[0]]}市町村決算カード」`;
const kindOf = (row: Row) => (row.name.endsWith("市") ? "市" : row.name.endsWith("区") ? "特別区" : "町村");

function buildFigures(stageDir: string): Figure[] {
  const byYear = Object.fromEntries(["2022", "2023", "2024"].map((fy) => {
    const doc = JSON.parse(readFileSync(join(stageDir, `settlement-card-${fy}.json`), "utf8")) as { fiscalYear: string; rows: Row[] };
    if (doc.fiscalYear !== fy || doc.rows.length !== MUNICIPALITIES) throw Error(`${fy}: 年度か団体数が違う (${doc.fiscalYear}・${doc.rows.length})`);
    return [fy, doc.rows];
  })) as Record<string, Row[]>;
  const latest = byYear["2024"];
  const cbr = (rows: Row[]) => finite(rows.map((r) => r.currentBalanceRatio));
  if (cbr(latest).length !== MUNICIPALITIES || finite(latest.map((r) => r.fiscalStrengthIndex)).length !== MUNICIPALITIES) throw Error("令和6年度の財政力指数か経常収支比率に欠けがある");

  const whiskerNote = "ひげは5〜95パーセンタイル";
  const byYearBox: Figure = {
    slug: "settlement-card-five-numbers-municipal", name: "current-balance-ratio-by-year-boxplot", kind: "boxplot", years: ["2022", "2023", "2024"],
    chart: { title: "経常収支比率の分布", meta: "全国1,741市区町村・単位：％", note: whiskerNote, source: sourceLine(["2022", "2023", "2024"]), decimals: 1,
      groups: ["2022", "2023", "2024"].map((fy) => spread(REIWA[fy], cbr(byYear[fy]))) },
  };

  const kinds = ["市", "特別区", "町村"];
  const dash = kinds.map((k) => latest.filter((r) => kindOf(r) === k && r.futureBurdenRatio === null).length);
  const valued = kinds.map((k) => latest.filter((r) => kindOf(r) === k && r.futureBurdenRatio !== null).length);
  if (dash.reduce((a, b) => a + b) + valued.reduce((a, b) => a + b) !== MUNICIPALITIES) throw Error("市・特別区・町村の合計が 1,741 にならない");
  const dashBars: Figure = {
    slug: "settlement-card-five-numbers-municipal", name: "future-burden-ratio-dash-bars", kind: "stacked", years: ["2024"],
    chart: { title: "将来負担比率が「―」の団体の割合", meta: "令和6年度・全国1,741市区町村", source: sourceLine(["2024"]), normalized: true, unit: "団体", decimals: 0,
      groups: kinds.map((k, i) => `${k}（${dash[i] + valued[i]}団体）`),
      categories: [{ label: "「―」（比率が計算されない）", values: dash }, { label: "比率の値がある", values: valued }] },
  };

  const scatter: Figure = {
    slug: "fiscal-strength-vs-current-balance-municipal", name: "fiscal-strength-vs-current-balance-scatter", kind: "scatter", years: ["2024"],
    chart: { title: "財政力指数と経常収支比率", meta: "令和6年度", source: sourceLine(["2024"]), level: "municipality", labelNames: [], namedOnly: true,
      xLabel: "財政力指数", yLabel: "経常収支比率（％）",
      points: latest.map((r) => ({ code: r.areaCode, name: `${r.prefName} ${r.name}`, x: r.fiscalStrengthIndex as number, y: r.currentBalanceRatio as number })) },
  };

  const groupOf = (fsi: number) => FSI_BOUNDS.filter((b) => fsi >= b).length;
  const groups = [0, 1, 2, 3].map((g) => latest.filter((r) => groupOf(r.fiscalStrengthIndex as number) === g));
  groups.forEach((rows, g) => { if (rows.length !== FSI_GROUP_COUNTS[g]) throw Error(`財政力指数の区分 ${g + 1} が ${rows.length} 団体 (記事は ${FSI_GROUP_COUNTS[g]})`); });
  const labels = ["0.27未満", "0.27以上0.44未満", "0.44以上0.66未満", "0.66以上"];
  const groupBox: Figure = {
    slug: "fiscal-strength-vs-current-balance-municipal", name: "current-balance-by-fiscal-strength-boxplot", kind: "boxplot", years: ["2024"],
    chart: { title: "財政力指数の区分ごとの経常収支比率", meta: "令和6年度・全国1,741市区町村・単位：％", note: whiskerNote, source: sourceLine(["2024"]), decimals: 2,
      groups: groups.map((rows, g) => spread(`財政力指数 ${labels[g]}（${rows.length}団体）`, cbr(rows))) },
  };
  return [byYearBox, dashBars, scatter, groupBox];
}

function sourceManifest(f: Figure) {
  return {
    kind: "derived",
    source: f.years.map((fy) => `soumu:${CARD_PAGES[fy]}`).join(" + "),
    transform: f.kind === "scatter" ? "全団体の財政力指数と経常収支比率を点で示す (名前は出さない)"
      : f.kind === "stacked" ? "団体名の末尾 (市・区・町村) で分け、将来負担比率が「―」の団体と値のある団体を数える"
        : "区分ごとに四分位と 5・95 パーセンタイルを線形補間で求める",
    generatedBy: GENERATED_BY,
    restore: RESTORE,
    areaScope: { level: "municipality", wardMode: "split", within: { kind: "nation" } },
    surveyScope: "not-applicable",
    surveyScopeReason: "e-Stat の調査ではなく、総務省が公表する決算の資料",
    displaySources: f.years.map((fy) => ({ label: `総務省「${REIWA[fy]}市町村決算カード」`, url: CARD_PAGES[fy] })),
    ...(f.kind === "scatter" ? { expectedPointCount: f.chart.points.length, pearsonR: round(pearson(f.chart.points), 2) } : {}),
  };
}

function render(f: Figure, theme: ChartTheme) {
  if (f.kind === "scatter") return renderRelationshipScatterChart(f.chart, theme);
  if (f.kind === "stacked") return renderStackedChart(f.chart, theme);
  return renderGroupBoxplotChart(f.chart, theme);
}

const NAMES = [
  ["settlement-card-five-numbers-municipal", "current-balance-ratio-by-year-boxplot"],
  ["settlement-card-five-numbers-municipal", "future-burden-ratio-dash-bars"],
  ["fiscal-strength-vs-current-balance-municipal", "fiscal-strength-vs-current-balance-scatter"],
  ["fiscal-strength-vs-current-balance-municipal", "current-balance-by-fiscal-strength-boxplot"],
] as const;

const stageDir = arg("--stage-dir");
let figures: Figure[];
if (stageDir) {
  figures = buildFigures(resolve(stageDir));
  for (const f of figures) {
    writeJson(join(dataDir(f.slug), `${f.name}.json`), { chartType: f.kind, years: f.years, ...f.chart });
    writeJson(join(dataDir(f.slug), `${f.name}.source.json`), sourceManifest(f));
  }
} else {
  figures = NAMES.map(([slug, name]) => {
    const path = join(dataDir(slug), `${name}.json`);
    if (!existsSync(path)) throw Error(`${path} が無い。--stage-dir で先にデータを作る`);
    const { chartType: kind, years, ...chart } = JSON.parse(readFileSync(path, "utf8"));
    return { slug, name, kind, years, chart } as Figure;
  });
}
for (const f of figures) {
  writeFileSync(join(dataDir(f.slug), `${f.name}.svg`), render(f, CHART_THEMES.light));
  writeFileSync(join(dataDir(f.slug), `${f.name}-dark.svg`), render(f, CHART_THEMES.dark));
  console.log(`${f.slug}/data/${f.name}.svg`);
}
