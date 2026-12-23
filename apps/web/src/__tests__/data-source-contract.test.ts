import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import referenceSources from "../../../../data/provenance/reference-sources/sources.json";

/**
 * 出典表示の統一契約を source レベルで固定する。
 *
 * - ページ末尾の「データ出典」を描画するのは `DataSourceList` だけ
 *   (ブログ本文の手書き節・ランキングの旧 RankingSourceCard のような別経路を作らない)
 * - e-Stat 統計表の URL は `buildEstatTableUrl` だけが組み立てる
 * - ranking item の `source` (builder が出力しない旧フィールド) を参照しない。
 *   参照すると本番では常に空になり、出典カードと JSON-LD が黙って消えていた
 *
 * 正典: `docs/01_技術設計/04_デザインシステム.md`「データ出典」
 */

const ROOT = process.cwd();
const SRC = path.resolve(ROOT, "src");

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const abs = path.join(dir, entry);
    if (statSync(abs).isDirectory()) {
      if (["node_modules", ".next", "__tests__"].includes(entry)) continue;
      out.push(...listSourceFiles(abs));
      continue;
    }
    if (/\.(ts|tsx)$/.test(entry) && !/\.test\.tsx?$/.test(entry)) out.push(abs);
  }
  return out;
}

const FILES = listSourceFiles(SRC).map((abs) => ({
  file: path.relative(ROOT, abs).split(path.sep).join("/"),
  source: readFileSync(abs, "utf8"),
}));

const DATA_SOURCE_LIST = "src/components/molecules/DataSourceList.tsx";

describe("data source contract", () => {
  it("共通出典の名称・URLを画面に直書きせず、JSON台帳のIDで参照する", () => {
    const literals = new Set(Object.values(referenceSources).flatMap(({ name, url }) => [name, url]));
    const offenders = FILES.filter(({ file, source }) => {
      if (![...literals].some((value) => source.includes(value))) return false;
      let found = false;
      const visit = (node: ts.Node) => {
        if (ts.isStringLiteralLike(node) && literals.has(node.text)) found = true;
        ts.forEachChild(node, visit);
      };
      visit(ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true));
      return found;
    }).map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it("ランキングの可視化直下でページ出典を重複描画しない", () => {
    const client = FILES.find(({ file }) => file.endsWith("/RankingKeyPageClient.tsx"))!.source;
    expect(client).not.toMatch(/SourceAttribution|\bsourceConfig\b|出典:/);
  });

  it("「データ出典」見出しを描画するのは DataSourceList だけ", () => {
    const offenders = FILES.filter(
      ({ file, source }) => file !== DATA_SOURCE_LIST && />\s*データ出典\s*</.test(source),
    ).map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it("e-Stat 統計表の URL を画面側で組み立てない (buildEstatTableUrl を使う)", () => {
    const offenders = FILES.filter(({ source }) => /e-stat\.go\.jp\/dbview\?sid=/.test(source)).map(
      ({ file }) => file,
    );
    expect(offenders).toEqual([]);
  });

  it("ChartFooter に編成統計名「社会・人口統計体系」を直書きしない (resolveAttribution で解決する)", () => {
    // 2026-10-26: ランキングの折れ線カードが SSDS 以外の表でも「社会・人口統計体系」と表示していた。
    // 表ごとに SSDS かどうかが変わる部品は statsDataId から解決する (単一調査の専用部品の調査名は対象外)。
    const offenders = FILES.filter(({ source }) =>
      /<ChartFooter[^>]*\bsource=\{?\s*["'`]社会・人口統計体系/.test(source),
    ).map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it("ranking item の旧 source フィールドを参照しない", () => {
    const offenders = FILES.filter(({ source }) =>
      /\b(?:rankingItem|itemDetail)\??\.source\b(?!Config)/.test(source),
    ).map(({ file }) => file);
    expect(offenders).toEqual([]);
  });

  it("ページ本体は DataSourceList を使って出典を出す", () => {
    const consumers = [
      "src/app/blog/[slug]/page.tsx",
      "src/features/ranking/components/RankingKeyPage/RankingPageClientShell.tsx",
      "src/app/municipalities/ranking/[rankingKey]/page.tsx",
      "src/app/geo/layers/[layerSlug]/page.tsx",
    ];
    const missing = consumers.filter(
      (file) => !FILES.find((entry) => entry.file === file)?.source.includes("<DataSourceList"),
    );
    expect(missing).toEqual([]);
  });
});

/**
 * 機能ごとの図に手で書いた出典の名前と URL (CHART-SOURCE-DERIVE-01 ③)。
 * 調査マスタにある調査は、書いた名前が調査の正式名を含むことを確かめる (調査名の書き違いを止める)。
 * マスタに無い出典は理由を書く。新しく書いた固定の出典は、この表に足すまでテストが落ちる。
 */
const FIXED_FOOTER_SOURCES: Array<{ file: string; text: string; surveyId: string | null; reason?: string }> = [
  { file: "src/features/property-price-distribution/components/ThemePropertyPriceDistributionClient.tsx", text: "不動産情報ライブラリ・国土数値情報（地価公示）", surveyId: null, reason: "国交省の API とGIS。調査マスタに無い" },
  { file: "src/features/property-price-distribution/components/ThemePropertyPriceDistributionClient.tsx", text: "https://www.reinfolib.mlit.go.jp/", surveyId: null, reason: "上の出典の公式ページ" },
  { file: "src/features/bridge-inspection-age/components/ThemeBridgeInspectionAgeClient.tsx", text: "国土交通省「道路メンテナンス年報」施設名一覧をstats47が集計", surveyId: null, reason: "独自集計。原表の URL は sourceLinks がデータから出す" },
  { file: "src/features/migration-flow/components/MigrationFlowSectionClient.tsx", text: "住民基本台帳人口移動報告", surveyId: "resident-registry-migration-report" },
  { file: "src/features/population-demographics/components/ThemeMigrationDemographicsClient.tsx", text: "住民基本台帳人口移動報告 2025年", surveyId: "resident-registry-migration-report" },
  { file: "src/features/local-finance-dashboard/components/FinanceCardsSectionClient.tsx", text: "地方財政状況調査（決算カード）", surveyId: "local-finance" },
  { file: "src/features/commute-flow/components/CommuteFlowSectionClient.tsx", text: "国勢調査 従業地・通学地集計", surveyId: "census" },
  { file: "src/features/finance-flow/components/FinanceSankey.tsx", text: "地方財政状況調査", surveyId: "local-finance" },
  { file: "src/features/medical-workforce/components/ThemeMedicalWorkforceClient.tsx", text: "令和6年医師・歯科医師・薬剤師統計 医師第5表", surveyId: "physician-survey" },
  { file: "src/features/medical-workforce/components/ThemeMedicalWorkforceClient.tsx", text: "令和6年医師・歯科医師・薬剤師統計 医師第21表", surveyId: "physician-survey" },
  { file: "src/features/area-profile/components/CityProfileSections.tsx", text: "国勢調査・日本の地域別将来推計人口（令和5年推計）", surveyId: "census" },
  { file: "src/features/area-profile/components/CityProfileSections.tsx", text: "経済センサス-活動調査", surveyId: "economic-census-activity" },
  { file: "src/features/area-profile/components/CityFlowSection.tsx", text: "国勢調査", surveyId: "census" },
  { file: "src/features/area-profile/components/CityFlowSection.tsx", text: "住民基本台帳人口移動報告", surveyId: "resident-registry-migration-report" },
  { file: "src/features/area-profile/components/CityProducersSection.tsx", text: "農林業センサス・漁業センサス", surveyId: "agriculture-forestry-census" },
  { file: "src/features/municipalities/components/CityIndustryLeadersTable.tsx", text: "経済センサス-活動調査", surveyId: "economic-census-activity" },
  { file: "src/features/region-comparison/components/MunicipalityChoroplethSection.tsx", text: "日本の地域別将来推計人口（令和5年推計）", surveyId: null, reason: "市区町村別の推計。マスタの「日本の将来推計人口」(全国) とは別の公表" },
  { file: "src/features/region-comparison/components/MunicipalityChoroplethSection.tsx", text: "https://www.ipss.go.jp/pp-shicyoson/j/shicyoson23/t-page.asp", surveyId: null, reason: "上の出典の公式ページ" },
];

describe("機能ごとの図に手で書いた出典", () => {
  const found = FILES.filter((f) => f.file.startsWith("src/features/") && f.file.endsWith(".tsx")).flatMap((f) =>
    [...f.source.matchAll(/\b(?:source|sourceLink)="([^"]+)"/g)].map((m) => ({ file: f.file, text: m[1] })),
  );

  it("固定の出典はすべて表に載っている (新しく書いたら表に足して監査に載せる)", () => {
    const key = (e: { file: string; text: string }) => `${e.file}::${e.text}`;
    expect(found.map(key).sort()).toEqual(FIXED_FOOTER_SOURCES.map(key).sort());
  });

  it("調査マスタの調査は、書いた名前が正式名を含み、マスタに無いものは理由がある", async () => {
    type Survey = { id: string; name: string };
    const mod = (await import("../../../../data/surveys/master/surveys.json")) as unknown as { default?: unknown; surveys?: Survey[] };
    const data = (mod.default ?? mod) as Survey[] | { surveys: Survey[] };
    const nameById = new Map((Array.isArray(data) ? data : data.surveys).map((s) => [s.id, s.name]));
    for (const entry of FIXED_FOOTER_SOURCES) {
      if (entry.surveyId === null) {
        expect(entry.reason, entry.text).toBeTruthy();
        continue;
      }
      expect(entry.text, entry.surveyId).toContain(nameById.get(entry.surveyId));
    }
  });
});
