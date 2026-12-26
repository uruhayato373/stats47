import type { RankingItem, RankingValue } from "../types";

/** 配布ファイルの 1 行。順位から外した参考値は順位が null で reference の印を持つ */
export type RankingDownloadRow = Omit<RankingValue, "rank"> & {
  rank: number | null;
  /** 推計の人数が下限未満で順位から外した値 */
  reference?: true;
};

const DEFAULT_AREA_NAME_HEADER = "都道府県名";

/**
 * 都道府県 × 年度の値を CSV 文字列に整形する。
 *
 * 単一系列フォーマット:
 * ```
 * 都道府県コード,都道府県名,2024年,2023年,...
 * 01000,北海道,5183687,5224614,...
 * ```
 *
 * UTF-8 + BOM 付与で Excel の文字化けを防ぐ。
 */
export function buildSingleSeriesCsv(
  values: readonly RankingDownloadRow[],
  citation?: CsvCitation,
  areaNameHeader = DEFAULT_AREA_NAME_HEADER,
): string {
  const BOM = "﻿";

  const yearsMap = new Map<string, string>();
  for (const v of values) yearsMap.set(v.yearCode, v.yearName);
  const yearCodes = [...yearsMap.keys()].sort((a, b) => b.localeCompare(a));

  const areaMap = new Map<
    string,
    { areaCode: string; areaName: string; values: Map<string, number> }
  >();
  for (const v of values) {
    if (v.value === null || v.value === undefined) continue;
    let entry = areaMap.get(v.areaCode);
    if (!entry) {
      entry = { areaCode: v.areaCode, areaName: v.areaName, values: new Map() };
      areaMap.set(v.areaCode, entry);
    }
    entry.values.set(v.yearCode, v.value);
  }

  const header = [
    "都道府県コード",
    areaNameHeader,
    ...yearCodes.map((yc) => yearsMap.get(yc) ?? yc),
  ];

  const sortedAreas = [...areaMap.values()].sort((a, b) =>
    a.areaCode.localeCompare(b.areaCode),
  );

  const rows = sortedAreas.map((area) => {
    const yearValues = yearCodes.map((yc) => area.values.get(yc) ?? "");
    return [area.areaCode, area.areaName, ...yearValues];
  });

  return BOM + [header, ...rows].map(toCsvLine).join("\n") + citationFooter(citation);
}

interface BasisSeries {
  basisKey: string;
  basisLabel: string;
  values: readonly RankingDownloadRow[];
}

/**
 * 複数の基準 (総数 / 人口10万人あたり / 面積100km²あたり / 1世帯あたり) を
 * 横並びにした「全基準まとめて」フォーマットの CSV を生成する。
 *
 * 列構成:
 * ```
 * 都道府県コード,都道府県名,
 *   総数_2024年,総数_2023年,...,
 *   人口10万人あたり_2024年,...,
 *   面積100km²あたり_2024年,...
 * ```
 */
export function buildAllBasesCsv(
  seriesList: readonly BasisSeries[],
  citation?: CsvCitation,
  areaNameHeader = DEFAULT_AREA_NAME_HEADER,
): string {
  const BOM = "﻿";

  // 全系列を通じた year コード → year ラベル
  const yearsMap = new Map<string, string>();
  for (const series of seriesList) {
    for (const v of series.values) yearsMap.set(v.yearCode, v.yearName);
  }
  const yearCodes = [...yearsMap.keys()].sort((a, b) => b.localeCompare(a));

  // areaCode → { areaName, values: Map<seriesIdx + yearCode, number> }
  const areaMap = new Map<
    string,
    { areaCode: string; areaName: string; values: Map<string, number> }
  >();

  seriesList.forEach((series, sIdx) => {
    for (const v of series.values) {
      if (v.value === null || v.value === undefined) continue;
      let entry = areaMap.get(v.areaCode);
      if (!entry) {
        entry = { areaCode: v.areaCode, areaName: v.areaName, values: new Map() };
        areaMap.set(v.areaCode, entry);
      }
      entry.values.set(`${sIdx}:${v.yearCode}`, v.value);
    }
  });

  // ヘッダー: 都道府県コード, 都道府県名, 基準A_2024, 基準A_2023, ..., 基準B_2024, ...
  const header: string[] = ["都道府県コード", areaNameHeader];
  seriesList.forEach((series) => {
    // 年の呼び方 (年 / 年度) は系列ごとに違いうる。その系列に無い年だけ全系列の表記を借りる
    const ownYears = new Map(series.values.map((v) => [v.yearCode, v.yearName]));
    for (const yc of yearCodes) {
      const yearLabel = ownYears.get(yc) ?? yearsMap.get(yc) ?? yc;
      header.push(`${series.basisLabel}_${yearLabel}`);
    }
  });

  const sortedAreas = [...areaMap.values()].sort((a, b) =>
    a.areaCode.localeCompare(b.areaCode),
  );

  const rows = sortedAreas.map((area) => {
    const row: (string | number)[] = [area.areaCode, area.areaName];
    seriesList.forEach((_, sIdx) => {
      for (const yc of yearCodes) {
        row.push(area.values.get(`${sIdx}:${yc}`) ?? "");
      }
    });
    return row;
  });

  return BOM + [header, ...rows].map(toCsvLine).join("\n") + citationFooter(citation);
}

/**
 * CSV の末尾に置く出典と加工の表記。e-Stat 利用規約の表記例 (https://www.e-stat.go.jp/terms-of-use) に沿い、
 * 出典・加工したこと・掲載ページ・作成日を残す (DOWNLOAD-CSV-CITATION-01: 卒論・レポートで引用する読者が最多)。
 * 先頭行は列見出しのまま保つため、表の後に空行を挟んで置く。
 */
export interface CsvCitation {
  readonly title?: string | null;
  readonly attribution?: RankingItem["attribution"];
  readonly source?: RankingItem["source"] | null;
  readonly dataSourceId?: string | null;
  readonly pageUrl: string;
  /** YYYY-MM-DD */
  readonly createdOn: string;
  /** 表に入れた系列。渡すと単位・参考値・系列ごとの出典を書く */
  readonly series?: readonly CsvCitationSeries[];
}

export interface CsvCitationSeries {
  readonly label: string;
  readonly values: readonly RankingDownloadRow[];
  /** stats47 が人口・面積で割った系列か。別の指標の公表値を並べた系列は false */
  readonly computed: boolean;
  /** 元指標と出典が違いうる系列 (別の指標の公表値) だけ渡す */
  readonly source?: Pick<CsvCitation, "attribution" | "source">;
}

function sourceText(c: Pick<CsvCitation, "attribution" | "source">): string | null {
  const surveys = (c.attribution?.originalSurveys ?? []).map((s) => s.name).join("・");
  const compilation = c.attribution?.compilation;
  if (compilation) {
    const name = compilation.url ? `${compilation.name}（${compilation.url}）` : compilation.name;
    return surveys ? `${name}（原典: ${surveys}）` : name;
  }
  if (surveys) return surveys;
  if (c.source?.name) return c.source.url ? `${c.source.name}（${c.source.url}）` : c.source.name;
  return null;
}

/** 単位の行。系列が 2 つ以上なら系列の名前を添える */
function unitRow(series: readonly CsvCitationSeries[]): string[][] {
  const units = series.flatMap(({ label, values }) => {
    const unit = values[0]?.unit;
    return unit ? [series.length > 1 ? `${label}: ${unit}` : unit] : [];
  });
  return units.length > 0 ? [["単位", units.join("、")]] : [];
}

/** 表の値のうち順位から外した参考値。列を増やさずに済むよう表の後ろで名指しする */
function referenceRows(series: readonly CsvCitationSeries[]): string[][] {
  return series.flatMap(({ label, values }) =>
    values
      .filter((v) => v.reference)
      .map((v) => [
        "参考値",
        `${series.length > 1 ? `${label} ` : ""}${v.yearName} ${v.areaName}（推計${v.sampleCount ?? "-"}人。推計の人数が少ないため順位から外した値）`,
      ]),
  );
}

function processingText(series: readonly CsvCitationSeries[] | undefined): string {
  const base = "上記の統計を stats47（https://stats47.jp/）が加工して作成";
  if (!series) return `${base}。人口・面積当たりの値は stats47 が算出`;
  const computed = series.filter((s) => s.computed).map((s) => `「${s.label}」`);
  return computed.length > 0 ? `${base}。${computed.join("")}の値は stats47 が算出` : base;
}

export function buildCsvCitationRows(c: CsvCitation): string[][] {
  const rows: string[][] = [];
  if (c.title) rows.push(["指標", c.title]);
  if (c.series) rows.push(...unitRow(c.series), ...referenceRows(c.series));
  const mainSource = sourceText(c);
  rows.push(["出典", mainSource ?? "掲載ページの出典欄を参照"]);
  for (const s of c.series ?? []) {
    const own = s.source ? sourceText(s.source) : null;
    if (own && own !== mainSource) rows.push([`出典（${s.label}）`, own]);
  }
  if (c.dataSourceId === "estat") rows.push(["統計の取得元", "政府統計の総合窓口(e-Stat)（https://www.e-stat.go.jp/）"]);
  rows.push(["加工", processingText(c.series)]);
  rows.push(["掲載ページ", c.pageUrl]);
  rows.push(["作成日", c.createdOn]);
  return rows;
}

function citationFooter(citation: CsvCitation | undefined): string {
  if (!citation) return "";
  return "\n\n" + buildCsvCitationRows(citation).map(toCsvLine).join("\n");
}

function escapeCsvCell(val: string | number): string {
  const s = String(val);
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsvLine(cells: (string | number)[]): string {
  return cells.map(escapeCsvCell).join(",");
}
