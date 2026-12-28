/**
 * 市区町村の年齢別の転入超過を、同じ人口区分の町と比べる Excel・CSV の生成器 (2026-12-26 の企画審査で採用した試作)。
 * 値は住民基本台帳人口移動報告の転入超過数を 3 年分足して年平均にし、2020 年国勢調査の人口千人当たりにする。
 * 欠測は 0 にせず、人口が 0 の町は率を作らない。順位と中央値は同じ人口区分の中と県内の中だけで数える。
 */
import ExcelJS from "exceljs";
import { injectCharts, type ChartPart } from "./comparison-workbook";

/** ファイル内の日時。固定して、同じ入力から同じ SHA を作る。 */
export const PEER_FILE_DATE = new Date("2026-12-26T00:00:00Z");

export const PEER_METRICS = [
  { key: "net-migration-aged-0-14", label: "0〜14歳" },
  { key: "net-migration-aged-20s-female", label: "20代の女性" },
  { key: "net-migration-aged-30s", label: "30代" },
  { key: "net-migration-aged-65-plus", label: "65歳以上" },
] as const;

export const PEER_YEARS = ["2023", "2024", "2025"] as const;

/** 人口区分 (2020年国勢調査の人口)。上の境界は含まない */
export const PEER_BANDS = [
  { label: "1万人未満", max: 10_000 },
  { label: "1万〜3万人", max: 30_000 },
  { label: "3万〜10万人", max: 100_000 },
  { label: "10万〜30万人", max: 300_000 },
  { label: "30万人以上", max: Infinity },
] as const;

export const STATUS_MISSING = "欠測";
export const STATUS_NO_POPULATION = "人口が0か無いため率を出さない";

export interface PeerTown {
  readonly code: string;
  /** 「県名 市区町村名」 */
  readonly name: string;
  /** 2020年国勢調査の人口。無ければ null */
  readonly population: number | null;
  /** 指標キー → 年 → 転入超過数。無い年は null */
  readonly counts: Readonly<Record<string, Readonly<Record<string, number | null>>>>;
}

export interface PeerCell {
  readonly rate: number | null;
  readonly status: string;
  readonly bandRank: number | null;
  readonly bandN: number;
  readonly bandMedian: number | null;
  readonly prefRank: number | null;
  readonly prefN: number;
}

export interface PeerRow {
  readonly town: PeerTown;
  readonly prefecture: string;
  readonly band: string;
  /** PEER_METRICS と同じ順 */
  readonly cells: readonly PeerCell[];
}

export function bandOf(population: number | null): string {
  if (population === null || population <= 0) return "";
  return PEER_BANDS.find((b) => population < b.max)!.label;
}

/** 3年の年平均の転入超過数を人口千人当たりにする。1年でも欠ければ率を作らない */
export function rateOf(town: PeerTown, metricKey: string): { rate: number | null; status: string } {
  const values = PEER_YEARS.map((y) => town.counts[metricKey]?.[y] ?? null);
  if (values.some((v) => v === null)) return { rate: null, status: STATUS_MISSING };
  if (town.population === null || town.population <= 0) return { rate: null, status: STATUS_NO_POPULATION };
  const mean = (values as number[]).reduce((a, b) => a + b, 0) / PEER_YEARS.length;
  return { rate: (mean / town.population) * 1000, status: "" };
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function buildPeerRows(towns: readonly PeerTown[]): PeerRow[] {
  const codes = new Set<string>();
  const names = new Set<string>();
  for (const t of towns) {
    if (!/^\d{5}$/.test(t.code)) throw new Error(`地域コードは5桁の文字列: ${t.code}`);
    if (codes.has(t.code)) throw new Error(`地域コードの重複: ${t.code}`);
    if (names.has(t.name)) throw new Error(`地域名の重複: ${t.name}`);
    codes.add(t.code);
    names.add(t.name);
  }
  const base = towns.map((town) => ({ town, prefecture: town.name.split(" ")[0], band: bandOf(town.population), rates: PEER_METRICS.map((m) => rateOf(town, m.key)) }));
  const perMetric = PEER_METRICS.map((_, j) => {
    const groups = (key: (r: (typeof base)[number]) => string) => {
      const out = new Map<string, number[]>();
      for (const r of base) {
        const v = r.rates[j].rate;
        if (v === null) continue;
        const k = key(r);
        out.set(k, [...(out.get(k) ?? []), v]);
      }
      return out;
    };
    return { band: groups((r) => r.band), pref: groups((r) => r.prefecture) };
  });
  return base.map(({ town, prefecture, band, rates }) => ({
    town,
    prefecture,
    band,
    cells: rates.map(({ rate, status }, j) => {
      const bandValues = perMetric[j].band.get(band) ?? [];
      const prefValues = perMetric[j].pref.get(prefecture) ?? [];
      // 同じ値は同じ順位 (大きい順)
      const rank = (list: number[]) => (rate === null ? null : list.filter((v) => v > rate).length + 1);
      return { rate, status, bandRank: rank(bandValues), bandN: bandValues.length, bandMedian: median(bandValues), prefRank: rank(prefValues), prefN: prefValues.length };
    }),
  }));
}

export const PEER_SHEET = { compare: "比較", data: "データ", source: "出典", usage: "使い方" } as const;
export const PEER_FIRST = 5;
export const PEER_SLOTS = 3;
/** 「データ」シートの指標1つ分の列数 (率・状態・区分内順位・区分の町数・区分の中央値・県内順位・県内の町数) */
export const PEER_BLOCK = 7;
export const PEER_FIXED = 5;
export const PEER_MEDIAN_LABEL = "1行目の町と同じ区分の中央値";

export interface PeerSource {
  readonly label: string;
  readonly survey: string;
  readonly statsDataId: string;
  readonly url: string;
  readonly retrievedAt: string;
}

export interface PeerSpec {
  readonly title: string;
  readonly rows: readonly PeerRow[];
  /** 既定で選ぶ市区町村コード (3件) */
  readonly selection: readonly string[];
  readonly sources: readonly PeerSource[];
}

export const peerNotes = (): string[] => [
  `値は ${PEER_YEARS[0]}〜${PEER_YEARS[PEER_YEARS.length - 1]} 年の転入超過数 (転入者数から転出者数を引いた数) の年平均を、2020年国勢調査の人口千人当たりにしたもの (単位 ‰)。分母はその年代の人口ではなく総人口。`,
  "国内の市区町村どうしの移動だけを数える (国外との出入りは含まない)。外国人を含む。政令指定都市は市の合計、東京23区は区ごと。",
  "順位は大きい順。人口区分と県内のそれぞれで、率を出せた市区町村だけを数える。同じ値は同じ順位。",
  "人口の少ない町村は、数人の移動で率が大きく変わる。順位の差は原因や施策の効果を示さない。",
  "欠測と人口が0の町は率を出さず、グラフに描かない。0とは扱わない。",
];

const col = (n: number): string => {
  let s = "";
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};
const q = (sheet: string) => `'${sheet}'`;
const NA = { error: "#N/A" } as const;
type Cached = string | number | typeof NA;

/** 指標 j の先頭列 (1始まり) */
export const blockStart = (j: number) => PEER_FIXED + 1 + j * PEER_BLOCK;

export async function buildPeerWorkbook(spec: PeerSpec): Promise<Buffer> {
  const { rows, selection } = spec;
  if (selection.length !== PEER_SLOTS || new Set(selection).size !== PEER_SLOTS) throw new Error("既定の選択は重複のない3件");
  const chosen = selection.map((code) => {
    const row = rows.find((r) => r.town.code === code);
    if (!row) throw new Error(`既定の選択が一覧に無い: ${code}`);
    return row;
  });
  const D = rows.length + 1;
  const last = PEER_FIRST + PEER_SLOTS - 1;
  const medianRow = last + 1;
  const wb = new ExcelJS.Workbook();
  wb.creator = "stats47";
  wb.created = PEER_FILE_DATE;
  wb.modified = PEER_FILE_DATE;
  wb.title = spec.title;
  wb.calcProperties = { fullCalcOnLoad: true };

  const cmp = wb.addWorksheet(PEER_SHEET.compare, { pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } });
  const data = wb.addWorksheet(PEER_SHEET.data, { views: [{ state: "frozen", xSplit: 2, ySplit: 1 }] });
  const src = wb.addWorksheet(PEER_SHEET.source);
  const use = wb.addWorksheet(PEER_SHEET.usage);

  data.addRow(["地域コード", "地域名", "都道府県", "人口 (2020年)", "人口区分", ...PEER_METRICS.flatMap((m) => [`${m.label} 年平均の転入超過率 (‰)`, `${m.label} 状態`, `${m.label} 区分内順位`, `${m.label} 区分の町数`, `${m.label} 区分の中央値 (‰)`, `${m.label} 県内順位`, `${m.label} 県内の町数`])]);
  for (const r of rows) {
    const added = data.addRow([r.town.code, r.town.name, r.prefecture, r.town.population, r.band, ...r.cells.flatMap((c) => [c.rate, c.status, c.bandRank, c.bandN, c.bandMedian, c.prefRank, c.prefN])]);
    added.getCell(1).numFmt = "@";
    PEER_METRICS.forEach((_, j) => {
      added.getCell(blockStart(j)).numFmt = "0.00";
      added.getCell(blockStart(j) + 4).numFmt = "0.00";
    });
  }
  data.getColumn(1).numFmt = "@";
  data.getColumn(1).width = 11;
  data.getColumn(2).width = 28;
  for (let c = 3; c <= PEER_FIXED + PEER_METRICS.length * PEER_BLOCK; c += 1) data.getColumn(c).width = 14;
  data.getRow(1).font = { bold: true };
  data.getRow(1).alignment = { wrapText: true, vertical: "top" };
  data.autoFilter = { from: { row: 1, column: 1 }, to: { row: D, column: PEER_FIXED + PEER_METRICS.length * PEER_BLOCK } };

  const rng = (n: number) => `${q(PEER_SHEET.data)}!$${col(n)}$2:$${col(n)}$${D}`;
  const at = (n: number, r: number) => `INDEX(${rng(n)},MATCH($B${r},${rng(1)},0))`;
  const header = (row: number, labels: string[]) => labels.forEach((h, i) => {
    const c = cmp.getCell(row, i + 1);
    c.value = h;
    c.font = { bold: true };
    c.alignment = { wrapText: true, vertical: "middle" };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF2F7" } };
  });
  const metricCol = (j: number) => 6 + j;

  cmp.getCell("A1").value = spec.title;
  cmp.getCell("A1").font = { bold: true, size: 14 };
  cmp.mergeCells(2, 1, 2, metricCol(PEER_METRICS.length - 1));
  cmp.getCell("A2").value = "黄色のセルで市区町村を選ぶと、表・順位・グラフが切り替わります。1行目が自分の町、2・3行目が比べる町です。";
  header(PEER_FIRST - 1, ["市区町村 (選ぶ)", "地域コード", "状態", "人口 (2020年)", "人口区分", ...PEER_METRICS.map((m) => `${m.label} (‰・年平均)`)]);
  chosen.forEach((row, i) => {
    const r = PEER_FIRST + i;
    const sel = cmp.getCell(r, 1);
    sel.value = row.town.name;
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFDEB" } };
    sel.dataValidation = { type: "list", allowBlank: false, formulae: [`${q(PEER_SHEET.data)}!$B$2:$B$${D}`], showErrorMessage: true, errorTitle: "一覧から選ぶ", error: "市区町村名は一覧から選んでください" };
    cmp.getCell(r, 2).value = { formula: `IFERROR(INDEX(${rng(1)},MATCH($A${r},${rng(2)},0)),"")`, result: row.town.code };
    cmp.getCell(r, 3).value = { formula: `IF($B${r}="","地域名が一覧にない",IF(COUNTIF($A$${PEER_FIRST}:$A${r},$A${r})>1,"重複した選択",""))`, result: "" };
    cmp.getCell(r, 4).value = { formula: `IF($C${r}<>"","",${at(4, r)})`, result: row.town.population ?? 0 };
    cmp.getCell(r, 4).numFmt = "#,##0";
    cmp.getCell(r, 5).value = { formula: `IF($C${r}<>"","",${at(5, r)})`, result: row.band };
    PEER_METRICS.forEach((_, j) => {
      const s = blockStart(j);
      const cell = cmp.getCell(r, metricCol(j));
      cell.value = { formula: `IF($C${r}<>"",NA(),IF(${at(s + 1, r)}<>"",NA(),${at(s, r)}))`, result: row.cells[j].rate ?? NA } as ExcelJS.CellValue;
      cell.numFmt = "0.00";
    });
  });
  cmp.getCell(medianRow, 1).value = PEER_MEDIAN_LABEL;
  cmp.getCell(medianRow, 5).value = { formula: `IF($C$${PEER_FIRST}<>"","",$E$${PEER_FIRST})`, result: chosen[0].band };
  PEER_METRICS.forEach((_, j) => {
    const s = blockStart(j);
    const cell = cmp.getCell(medianRow, metricCol(j));
    cell.value = { formula: `IF($C$${PEER_FIRST}<>"",NA(),IF(${at(s + 1, PEER_FIRST)}<>"",NA(),${at(s + 4, PEER_FIRST)}))`, result: chosen[0].cells[j].rate === null ? NA : (chosen[0].cells[j].bandMedian ?? NA) } as ExcelJS.CellValue;
    cell.numFmt = "0.00";
  });

  const rankTable = (top: number, title: string, rankOffset: number, pick: (c: PeerCell) => [number | null, number]) => {
    cmp.getCell(top, 1).value = title;
    cmp.getCell(top, 1).font = { bold: true };
    header(top + 1, ["市区町村", "", "", "", "", ...PEER_METRICS.map((m) => m.label)]);
    chosen.forEach((row, i) => {
      const r = PEER_FIRST + i;
      const out = top + 2 + i;
      cmp.getCell(out, 1).value = { formula: `$A$${r}`, result: row.town.name };
      PEER_METRICS.forEach((_, j) => {
        const s = blockStart(j);
        const [rank, n] = pick(row.cells[j]);
        const result: Cached = rank === null ? "" : `${rank} / ${n}`;
        cmp.getCell(out, metricCol(j)).value = { formula: `IF($C${r}<>"","",IF(${at(s + 1, r)}<>"","",${at(s + rankOffset, r)}&" / "&${at(s + rankOffset + 1, r)}))`, result: result as string };
        cmp.getCell(out, metricCol(j)).alignment = { horizontal: "right" };
      });
    });
  };
  const bandTop = medianRow + 2;
  rankTable(bandTop, "同じ人口区分の中の順位 (大きい順・順位 / 町の数)", 2, (c) => [c.bandRank, c.bandN]);
  const prefTop = bandTop + 2 + PEER_SLOTS + 1;
  rankTable(prefTop, "同じ都道府県の中の順位 (大きい順・順位 / 町の数)", 5, (c) => [c.prefRank, c.prefN]);
  const noteTop = prefTop + 2 + PEER_SLOTS + 1;
  const notes = [...peerNotes(), "出典は「出典」シート。stats47 が抽出・計算した資料で、国・府省・自治体の公認や推奨を示すものではありません。"];
  // 長い注記は表の幅で折り返す (印刷範囲の外へ流れて切れないようにする)
  const wrapAcross = (row: number, text: string, height: number) => {
    cmp.mergeCells(row, 1, row, metricCol(PEER_METRICS.length - 1));
    cmp.getCell(row, 1).value = text;
    cmp.getCell(row, 1).alignment = { wrapText: true, vertical: "top" };
    cmp.getRow(row).height = height;
  };
  notes.forEach((t, i) => wrapAcross(noteTop + i, t, 32));
  cmp.getColumn(1).width = 30;
  cmp.getColumn(2).width = 11;
  cmp.getColumn(3).width = 16;
  cmp.getColumn(4).width = 13;
  cmp.getColumn(5).width = 14;
  PEER_METRICS.forEach((_, j) => { cmp.getColumn(metricCol(j)).width = 20; });
  const chartTop = noteTop + notes.length + 1;
  const CHART_ROWS = 15;
  cmp.pageSetup.printArea = `A1:${col(metricCol(PEER_METRICS.length - 1))}${chartTop + CHART_ROWS * 2 + 1}`;

  src.addRow(["項目", "調査", "statsDataId", "URL", "取得日"]);
  src.getRow(1).font = { bold: true };
  for (const s of spec.sources) src.addRow([s.label, s.survey, s.statsDataId, { text: s.url, hyperlink: s.url }, s.retrievedAt]);
  src.getColumn(1).width = 30;
  src.getColumn(2).width = 40;
  src.getColumn(3).width = 14;
  src.getColumn(4).width = 60;
  src.getColumn(5).width = 12;

  use.getColumn(1).width = 110;
  [
    spec.title,
    "",
    "1. 「比較」シートの黄色のセル (A5) で自分の町を選ぶ。一覧から選ぶか、「県名 市区町村名」の形で入力する。",
    "2. A6・A7 で比べる町を選ぶ。",
    "3. 上の表は年平均の転入超過率、下の表は同じ人口区分の中と県内の順位。",
    "4. グラフは右端の棒が、1行目の町と同じ人口区分の中央値。",
    "5. 全市区町村の値は「データ」シートの見出しの矢印で絞り込める。",
    "",
    "印刷は「比較」シートが横向き・幅1ページ。資料に貼るときは、単位 (‰・年平均) と出典を一緒に残してください。",
  ].forEach((t, i) => {
    use.getCell(i + 1, 1).value = t;
    use.getCell(i + 1, 1).alignment = { wrapText: true };
  });

  const raw = Buffer.from(await wb.xlsx.writeBuffer());
  const catRef = `${q(PEER_SHEET.compare)}!$A$${PEER_FIRST}:$A$${medianRow}`;
  const categories = [...chosen.map((r) => r.town.name), PEER_MEDIAN_LABEL];
  const charts: ChartPart[] = PEER_METRICS.map((m, j) => {
    const c = col(metricCol(j));
    const title = `${m.label}の年平均の転入超過率 (‰)`;
    return {
      title,
      sheetFile: "sheet1.xml",
      catRef,
      valRefs: [`${q(PEER_SHEET.compare)}!$${c}$${PEER_FIRST}:$${c}$${medianRow}`],
      anchor: { col: (j % 2) * 5, row: chartTop - 1 + Math.floor(j / 2) * CHART_ROWS, cols: 5, rows: CHART_ROWS - 1 },
      catCache: categories,
      valCaches: [[...chosen.map((r) => r.cells[j].rate), chosen[0].cells[j].rate === null ? null : chosen[0].cells[j].bandMedian]],
      seriesNames: [title],
      stacked: false,
      valueFormat: "0.0",
      labelsAtEdge: true,
    };
  });
  return injectCharts(raw, charts);
}

const csv = (rows: readonly (readonly (string | number | null)[])[]): string =>
  `﻿${rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n")}\r\n`;

/** 年ごとの原数 (加工前)。検算の起点にする */
export function peerAnnualCsv(rows: readonly PeerRow[]): string {
  return csv([
    ["地域コード", "地域名", "指標キー", "年齢", "年", "転入超過数 (人)"],
    ...rows.flatMap((r) => PEER_METRICS.flatMap((m) => PEER_YEARS.map((y) => [r.town.code, r.town.name, m.key, m.label, y, r.town.counts[m.key]?.[y] ?? null]))),
  ]);
}

export function peerTableCsv(rows: readonly PeerRow[]): string {
  return csv([
    ["地域コード", "地域名", "人口 (2020年)", "人口区分", ...PEER_METRICS.flatMap((m) => [`${m.label} 年平均の転入超過率 (‰)`, `${m.label} 状態`, `${m.label} 区分内順位`, `${m.label} 区分の町数`, `${m.label} 区分の中央値 (‰)`, `${m.label} 県内順位`, `${m.label} 県内の町数`])],
    ...rows.map((r) => [r.town.code, r.town.name, r.town.population, r.band, ...r.cells.flatMap((c) => [c.rate, c.status, c.bandRank, c.bandN, c.bandMedian, c.prefRank, c.prefN])]),
  ]);
}
