/**
 * 地域比較の分析テンプレート (.xlsx)。DATA-PACK-DEVELOPMENT-01 / DATA-PACK-ROLLOUT-01 PHASE 3・4。
 *
 * 購入者が「比較」シートの黄色いセルで地域を選ぶと、比較表・指標ごとの別々のグラフ・出典と注記が連動する。
 * - 数式は INDEX/MATCH で「データ」シートから引く。欠測・秘匿は 0 にせず、グラフ用の列は #N/A (線・棒を描かない)
 * - 地域コードは 5 桁の文字列 (先頭ゼロを保つ)。地域名は一覧から選ぶ (入力規則)
 * - 構成比 (composition) は公表総額を分母にする。秘匿の業種は比率を出さず、公表総額との差 (「その他・秘匿の業種」) に含める。
 *   秘匿が 1 業種だけの地域は差が秘匿値そのものになるので、比率を一切出さない (差し引きで復元させない)。内訳の欠測・非公表の地域も出さない
 * - 横断パックは lineage で列ごとに元の商品ID・版・指標・年・地域単位・出典へ戻れる
 *
 * exceljs はグラフを書けないので、生成後に DrawingML のグラフ部品 (xl/charts・xl/drawings) を ZIP に足す。
 * グラフの参照範囲は「比較」シートのグラフ用の列で、固定画像ではない。
 */
import { isPrefectureAreaCode } from "@stats47/area";
import ExcelJS from "exceljs";
import JSZip from "jszip";

/** ファイル内の日時。固定して、同じ入力から同じ SHA を作る (検収の記録と実体を照合するため)。 */
const FILE_DATE = new Date("2026-12-21T00:00:00Z");

export type CellValue = number | null | "suppressed";

export interface CompareArea {
  readonly code: string;
  readonly name: string;
}

export interface CompareMetric {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly year: string;
  readonly source: string;
  /** real = 販売版・公開済みの実データ / fictitious = 動作確認用の架空値 (シートに明記する) */
  readonly mode: "real" | "fictitious";
  readonly values: Readonly<Record<string, CellValue>>;
}

export interface CompareComposition {
  readonly label: string;
  readonly unit: string;
  readonly year: string;
  readonly source: string;
  readonly mode: "real" | "fictitious";
  /** 分母の公表総額 (地域コード → 値) */
  readonly totals: Readonly<Record<string, CellValue>>;
  readonly categories: readonly { readonly key: string; readonly label: string }[];
  readonly values: Readonly<Record<string, Readonly<Record<string, CellValue>>>>;
}

export interface LineageEntry {
  readonly column: string;
  readonly productId: string;
  readonly version: string;
  readonly metricKey: string;
  readonly year: string;
  readonly areaUnit: "prefecture" | "municipality";
  readonly source: string;
}

export interface ComparisonSpec {
  readonly title: string;
  readonly subjectId: string;
  readonly areaUnit: "prefecture" | "municipality";
  readonly areas: readonly CompareArea[];
  readonly metrics: readonly CompareMetric[];
  readonly composition?: CompareComposition;
  /** 既定で選ぶ地域コード (件数 = 選べる枠の数) */
  readonly selection: readonly string[];
  readonly notes: readonly string[];
  readonly usage: readonly string[];
  readonly lineage?: readonly LineageEntry[];
}

export const SHEET = { compare: "比較", data: "データ", comp: "構成", compData: "構成データ", source: "出典", usage: "使い方", lineage: "構成元" } as const;
export const FIRST_ROW = 5;
const MISSING = "欠測";
export const REASON_MISSING = "内訳が公表されていない・欠測があるため比率を出さない";
export const REASON_SINGLE_SUPPRESSED = "秘匿が1業種だけのため比率を出さない (差し引きで秘匿値が分かる)";
export const OTHER_LABEL = "その他・秘匿の業種";
const SUPPRESSED = "秘匿";

/** 入力の検査。直せない不一致は生成を止める (価格・名前で補わない) */
export function validateSpec(spec: ComparisonSpec): void {
  const codes = new Set<string>();
  for (const a of spec.areas) {
    if (typeof a.code !== "string" || !/^\d{5}$/.test(a.code)) throw new Error(`地域コードは5桁の文字列: ${String(a.code)}`);
    if (codes.has(a.code)) throw new Error(`地域コードの重複: ${a.code}`);
    const isPref = isPrefectureAreaCode(a.code);
    if (spec.areaUnit === "prefecture" && !isPref) throw new Error(`都道府県の比較に市区町村コード: ${a.code}`);
    if (spec.areaUnit === "municipality" && isPref) throw new Error(`市区町村の比較に都道府県コード: ${a.code}`);
    codes.add(a.code);
  }
  const names = new Set(spec.areas.map((a) => a.name));
  if (names.size !== spec.areas.length) throw new Error("地域名の重複 (一覧から一意に選べない)");
  if (spec.metrics.length === 0 || spec.metrics.length > 2) throw new Error("指標は1〜2列");
  for (const m of spec.metrics) {
    if (!m.year || !m.unit) throw new Error(`指標の年・単位の欠落: ${m.key}`);
    for (const code of Object.keys(m.values)) if (!codes.has(code)) throw new Error(`地域一覧に無いコードの値: ${m.key} ${code}`);
  }
  if (new Set(spec.selection).size !== spec.selection.length) throw new Error("既定の選択に重複");
  for (const code of spec.selection) if (!codes.has(code)) throw new Error(`既定の選択が地域一覧に無い: ${code}`);
  if (spec.composition) {
    const c = spec.composition;
    if (c.categories.length === 0) throw new Error("構成の内訳が無い");
    for (const code of Object.keys(c.values)) if (!codes.has(code)) throw new Error(`構成に地域一覧に無いコード: ${code}`);
  }
  if (spec.lineage) {
    for (const l of spec.lineage) {
      if (l.areaUnit !== spec.areaUnit) throw new Error(`構成元の地域単位が違う: ${l.productId} ${l.areaUnit}`);
      if (!l.version || !l.year || !l.productId) throw new Error(`構成元の版・年・商品IDの欠落: ${l.column}`);
    }
    const cols = spec.lineage.map((l) => l.column);
    for (const m of spec.metrics) if (!cols.includes(m.label)) throw new Error(`構成元に戻れない列: ${m.label}`);
  }
}

const colLetter = (n: number): string => {
  let s = "";
  for (let x = n; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};
export const colNumber = (letters: string): number => [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0);
const q = (sheet: string) => `'${sheet}'`;

/** 期待値の計算 (生成器のキャッシュ値と検査の期待値に使う)。表示文字列とグラフ値を返す */
export function expectedRow(spec: ComparisonSpec, selected: readonly string[], index: number) {
  const name = selected[index];
  const area = spec.areas.find((a) => a.name === name);
  const dup = selected.slice(0, index).includes(name);
  const status = !area ? "地域名が一覧にない" : dup ? "重複した選択" : "";
  const metrics = spec.metrics.map((m) => {
    if (status) return { display: "", chart: null as number | null };
    const v = m.values[area!.code];
    if (v === undefined || v === null) return { display: MISSING, chart: null };
    if (v === "suppressed") return { display: SUPPRESSED, chart: null };
    return { display: v, chart: v };
  });
  return { code: area?.code ?? "", status, metrics };
}

export function expectedShares(spec: ComparisonSpec, selected: readonly string[], index: number) {
  const c = spec.composition!;
  const row = expectedRow(spec, selected, index);
  if (row.status) return { reason: "", shares: c.categories.map(() => null as number | null), other: null as number | null };
  const total = c.totals[row.code];
  const vals = c.categories.map((cat) => c.values[row.code]?.[cat.key]);
  if (total === undefined || total === null || total === "suppressed" || total === 0) return { reason: "公表総額が無いため比率を出さない", shares: vals.map(() => null), other: null };
  if (vals.some((v) => v === undefined || v === null)) return { reason: REASON_MISSING, shares: vals.map(() => null), other: null };
  if (vals.filter((v) => v === "suppressed").length === 1) return { reason: REASON_SINGLE_SUPPRESSED, shares: vals.map(() => null), other: null };
  const sum = vals.reduce<number>((t, v) => t + (typeof v === "number" ? v : 0), 0);
  return { reason: "", shares: vals.map((v) => (typeof v === "number" ? v / total : null)), other: (total - sum) / total };
}

export interface BuiltWorkbook {
  readonly buffer: Buffer;
  readonly charts: readonly { title: string; sheet: string; catRef: string; valRefs: readonly string[] }[];
}

export async function buildComparisonWorkbook(spec: ComparisonSpec): Promise<BuiltWorkbook> {
  validateSpec(spec);
  const wb = new ExcelJS.Workbook();
  wb.creator = "stats47";
  wb.created = FILE_DATE;
  wb.modified = FILE_DATE;
  wb.title = spec.title;
  wb.calcProperties = { fullCalcOnLoad: true }; // 地域を選び直す前でも、開いた時点で Excel が数式を計算し直す
  const n = spec.areas.length;
  const D = n + 1; // データの最終行
  const k = spec.selection.length;
  const last = FIRST_ROW + k - 1;
  const defaults = spec.selection.map((code) => spec.areas.find((a) => a.code === code)!.name);
  const anyFictitious = spec.metrics.some((m) => m.mode === "fictitious") || spec.composition?.mode === "fictitious";

  // 比較シート (先頭に置く)
  const cmp = wb.addWorksheet(SHEET.compare, { pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } });
  cmp.getCell("A1").value = spec.title;
  cmp.getCell("A1").font = { bold: true, size: 14 };
  cmp.getCell("A2").value = `黄色のセルで${spec.areaUnit === "prefecture" ? "都道府県" : "市区町村"}を一覧から選ぶと、表とグラフが切り替わります。欠測・秘匿は0にせず、グラフに描きません。`;
  if (anyFictitious) {
    cmp.getCell("A3").value = "【注意】架空の値を含む動作確認用の試作です。販売・公表に使わないでください。";
    cmp.getCell("A3").font = { bold: true, color: { argb: "FFC00000" } };
  }
  const metricCols = spec.metrics.map((_, j) => ({ display: 4 + j, chart: 4 + spec.metrics.length + j }));
  const header = ["地域 (選ぶ)", "地域コード", "状態", ...spec.metrics.map((m) => `${m.label} (${m.year}年・${m.unit})${m.mode === "fictitious" ? " ※架空" : ""}`), ...spec.metrics.map((m) => `グラフ用: ${m.label}`)];
  header.forEach((h, i) => {
    const c = cmp.getCell(FIRST_ROW - 1, i + 1);
    c.value = h;
    c.font = { bold: true };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF2F7" } };
  });
  const dataCol = (j: number, offset: 0 | 1) => colLetter(3 + j * 2 + offset); // C,D / E,F
  const rng = (col: string) => `${q(SHEET.data)}!$${col}$2:$${col}$${D}`;
  for (let i = 0; i < k; i += 1) {
    const r = FIRST_ROW + i;
    const exp = expectedRow(spec, defaults, i);
    const sel = cmp.getCell(r, 1);
    sel.value = defaults[i];
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFDEB" } };
    sel.dataValidation = { type: "list", allowBlank: false, formulae: [`${q(SHEET.data)}!$B$2:$B$${D}`], showErrorMessage: true, errorTitle: "一覧から選ぶ", error: "地域名は一覧から選んでください" };
    cmp.getCell(r, 2).value = { formula: `IFERROR(INDEX(${rng("A")},MATCH($A${r},${rng("B")},0)),"")`, result: exp.code };
    cmp.getCell(r, 3).value = { formula: `IF($B${r}="","地域名が一覧にない",IF(COUNTIF($A$${FIRST_ROW}:$A${r},$A${r})>1,"重複した選択",""))`, result: exp.status };
    spec.metrics.forEach((_, j) => {
      const val = rng(dataCol(j, 0));
      const st = rng(dataCol(j, 1));
      const at = (range: string) => `INDEX(${range},MATCH($B${r},${rng("A")},0))`;
      const e = exp.metrics[j];
      cmp.getCell(r, metricCols[j].display).value = { formula: `IF($C${r}<>"","",IF(${at(st)}<>"",${at(st)},${at(val)}))`, result: e.display as string | number };
      cmp.getCell(r, metricCols[j].chart).value = { formula: `IF($C${r}<>"",NA(),IF(${at(st)}<>"",NA(),${at(val)}))`, result: e.chart === null ? { error: "#N/A" } : e.chart } as ExcelJS.CellValue;
      cmp.getCell(r, metricCols[j].display).numFmt = "#,##0.0##";
    });
  }
  const noteStart = last + 2;
  const notes = [
    ...spec.metrics.map((m) => `${m.label}: ${m.year}年・${m.unit}。出典: ${m.source}${m.mode === "fictitious" ? " ※この列は架空の値" : ""}`),
    ...(spec.composition ? [`${spec.composition.label}: ${spec.composition.year}年・${spec.composition.unit}。分母は公表総額。秘匿の業種は「その他・秘匿の業種」に含め、秘匿が1業種だけの地域と内訳の無い地域は比率を出さない。出典: ${spec.composition.source}${spec.composition.mode === "fictitious" ? " ※架空の値" : ""}`] : []),
    ...spec.notes,
    "加工: stats47 が出典の表から抽出・整形。国・府省・自治体の公認・推奨を示すものではありません。",
  ];
  notes.forEach((t, i) => { cmp.getCell(noteStart + i, 1).value = t; });
  cmp.getColumn(1).width = 22;
  cmp.getColumn(2).width = 10;
  cmp.getColumn(3).width = 18;
  for (const m of metricCols) cmp.getColumn(m.display).width = 26;
  for (const m of metricCols) cmp.getColumn(m.chart).hidden = false;
  cmp.pageSetup.printArea = `A1:${colLetter(3 + spec.metrics.length * 2)}${noteStart + notes.length + 34}`;

  // データシート
  const data = wb.addWorksheet(SHEET.data);
  data.addRow(["地域コード", "地域名", ...spec.metrics.flatMap((m) => [`${m.label} (${m.year}年・${m.unit})`, `${m.label} の状態`])]);
  for (const a of spec.areas) {
    const row: (string | number | null)[] = [a.code, a.name];
    for (const m of spec.metrics) {
      const v = m.values[a.code];
      row.push(typeof v === "number" ? v : null, v === "suppressed" ? SUPPRESSED : v === undefined || v === null ? MISSING : "");
    }
    const added = data.addRow(row);
    added.getCell(1).numFmt = "@";
  }
  data.getColumn(1).numFmt = "@";

  // 構成
  const charts: { title: string; sheet: string; catRef: string; valRefs: string[] }[] = [];
  const catRef = `${q(SHEET.compare)}!$A$${FIRST_ROW}:$A$${last}`;
  spec.metrics.forEach((m, j) => {
    const col = colLetter(metricCols[j].chart);
    charts.push({ title: `${m.label} (${m.year}年・${m.unit})${m.mode === "fictitious" ? " ※架空" : ""}`, sheet: SHEET.compare, catRef, valRefs: [`${q(SHEET.compare)}!$${col}$${FIRST_ROW}:$${col}$${last}`] });
  });
  if (spec.composition) {
    const c = spec.composition;
    const cd = wb.addWorksheet(SHEET.compData);
    const sumCol = colLetter(4 + c.categories.length);
    cd.addRow(["地域コード", `公表総額 (${c.year}年・${c.unit})`, "内訳の秘匿・欠測", ...c.categories.map((x) => x.label), "公表された業種の合計"]);
    spec.areas.forEach((a, ai) => {
      const vals = c.categories.map((x) => c.values[a.code]?.[x.key]);
      const total = c.totals[a.code];
      const flag = total === "suppressed" || total === null || total === undefined || total === 0 ? "総額なし" : vals.some((v) => v === undefined || v === null) ? MISSING : vals.filter((v) => v === "suppressed").length === 1 ? SUPPRESSED : "";
      const row = ai + 2;
      const published = vals.reduce<number>((t, v) => t + (typeof v === "number" ? v : 0), 0);
      // 業種のセルは空白にしない (数値・「秘匿」・「欠測」)。空白は Excel と検査器で ISNUMBER の結果が違うため
      const added = cd.addRow([a.code, typeof total === "number" ? total : null, flag, ...vals.map((v) => (typeof v === "number" ? v : v === "suppressed" ? SUPPRESSED : MISSING)),
        { formula: `SUM(D${row}:${colLetter(3 + c.categories.length)}${row})`, result: published }]);
      added.getCell(1).numFmt = "@";
    });
    const comp = wb.addWorksheet(SHEET.comp, { pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 } });
    comp.getCell("A1").value = `${c.label} (${c.year}年・公表総額に占める割合)`;
    comp.getCell("A1").font = { bold: true, size: 13 };
    comp.getCell("A2").value = "比率は公表総額を分母にする。秘匿の業種は空欄にし「その他・秘匿の業種」に含める。秘匿が1業種だけの地域と内訳の無い地域は比率を出さず、理由を表示する。";
    const head = ["地域", "比率を出さない理由", ...c.categories.map((x) => x.label), `${OTHER_LABEL} (公表総額との差)`];
    head.forEach((h, i) => { const cell = comp.getCell(FIRST_ROW - 1, i + 1); cell.value = h; cell.font = { bold: true }; });
    const cr = (col: string) => `${q(SHEET.compData)}!$${col}$2:$${col}$${D}`;
    for (let i = 0; i < k; i += 1) {
      const r = FIRST_ROW + i;
      const er = expectedShares(spec, defaults, i);
      const at = (col: string) => `INDEX(${cr(col)},MATCH(${q(SHEET.compare)}!$B${r},${cr("A")},0))`;
      comp.getCell(r, 1).value = { formula: `${q(SHEET.compare)}!$A${r}`, result: defaults[i] };
      comp.getCell(r, 2).value = { formula: `IF(${q(SHEET.compare)}!$C${r}<>"","",IF(${at("C")}="総額なし","公表総額が無いため比率を出さない",IF(${at("C")}="${SUPPRESSED}","${REASON_SINGLE_SUPPRESSED}",IF(${at("C")}="${MISSING}","${REASON_MISSING}",""))))`, result: er.reason };
      c.categories.forEach((_, ci) => {
        const col = colLetter(4 + ci);
        const share = er.shares[ci];
        comp.getCell(r, 3 + ci).value = { formula: `IF(OR(${q(SHEET.compare)}!$C${r}<>"",$B${r}<>""),NA(),IF(ISNUMBER(${at(col)}),${at(col)}/${at("B")},NA()))`, result: share === null ? { error: "#N/A" } : share } as ExcelJS.CellValue;
        comp.getCell(r, 3 + ci).numFmt = "0.0%";
      });
      comp.getCell(r, 3 + c.categories.length).value = { formula: `IF(OR(${q(SHEET.compare)}!$C${r}<>"",$B${r}<>""),NA(),(${at("B")}-${at(sumCol)})/${at("B")})`, result: er.other === null ? { error: "#N/A" } : er.other } as ExcelJS.CellValue;
      comp.getCell(r, 3 + c.categories.length).numFmt = "0.0%";
    }
    comp.getColumn(1).width = 20;
    comp.getColumn(2).width = 30;
    const valRefs = [...c.categories.map((_, ci) => colLetter(3 + ci)), colLetter(3 + c.categories.length)].map((col) => `${q(SHEET.comp)}!$${col}$${FIRST_ROW}:$${col}$${last}`);
    charts.push({ title: `${c.label}の構成 (${c.year}年)${c.mode === "fictitious" ? " ※架空" : ""}`, sheet: SHEET.comp, catRef: `${q(SHEET.comp)}!$A$${FIRST_ROW}:$A$${last}`, valRefs });
  }

  const src = wb.addWorksheet(SHEET.source);
  src.addRow(["列", "年", "単位", "出典", "値の種類"]);
  for (const m of spec.metrics) src.addRow([m.label, m.year, m.unit, m.source, m.mode === "real" ? "実データ" : "架空 (動作確認用)"]);
  if (spec.composition) src.addRow([spec.composition.label, spec.composition.year, spec.composition.unit, spec.composition.source, spec.composition.mode === "real" ? "実データ" : "架空 (動作確認用)"]);
  if (spec.lineage) {
    const lin = wb.addWorksheet(SHEET.lineage);
    lin.addRow(["列", "元の商品ID", "版", "指標キー", "年", "地域単位", "出典"]);
    for (const l of spec.lineage) lin.addRow([l.column, l.productId, l.version, l.metricKey, l.year, l.areaUnit, l.source]);
  }
  const use = wb.addWorksheet(SHEET.usage);
  use.getColumn(1).width = 110;
  [spec.title, "", ...spec.usage.map((t, i) => `${i + 1}. ${t}`), "", "印刷: 「比較」シートは横向き・幅1ページに収まる設定です。グラフは表の右に配置しています。"].forEach((t, i) => { use.getCell(i + 1, 1).value = t; });

  const raw = Buffer.from(await wb.xlsx.writeBuffer());
  const sheetIndex = (name: string) => wb.worksheets.findIndex((w) => w.name === name) + 1;
  const chartCache = (ref: string) => cachedValues(spec, defaults, ref, metricCols);
  const buffer = await injectCharts(raw, charts.map((c, i) => ({
    ...c,
    sheetFile: `sheet${sheetIndex(c.sheet)}.xml`,
    anchor: c.sheet === SHEET.compare
      ? { col: 4 + spec.metrics.length * 2 + 1, row: 3 + i * 18, cols: 9, rows: 17 }
      : { col: 3 + (spec.composition?.categories.length ?? 0) + 2, row: 3, cols: 10, rows: 20 },
    catCache: defaults,
    valCaches: c.valRefs.map(chartCache),
    seriesNames: c.sheet === SHEET.comp ? [...spec.composition!.categories.map((x) => x.label), OTHER_LABEL] : [c.title],
    stacked: c.sheet === SHEET.comp,
  })));
  return { buffer, charts };
}

function cachedValues(spec: ComparisonSpec, defaults: readonly string[], ref: string, metricCols: { chart: number }[]): (number | null)[] {
  const m = ref.match(/!\$([A-Z]+)\$/);
  const col = m ? m[1] : "";
  const k = defaults.length;
  if (ref.startsWith(q(SHEET.comp))) {
    const ci = colNumber(col) - 3; // C 列が内訳の先頭
    return Array.from({ length: k }, (_, i) => {
      const er = expectedShares(spec, defaults, i);
      return ci < spec.composition!.categories.length ? er.shares[ci] : er.other;
    });
  }
  const j = metricCols.findIndex((mc) => colLetter(mc.chart) === col);
  return Array.from({ length: k }, (_, i) => expectedRow(spec, defaults, i).metrics[j].chart);
}

export interface ChartPart {
  title: string;
  sheetFile: string;
  catRef: string;
  valRefs: readonly string[];
  anchor: { col: number; row: number; cols: number; rows: number };
  catCache: readonly string[];
  valCaches: readonly (number | null)[][];
  seriesNames: readonly string[];
  stacked: boolean;
  /** 値の軸の表示形式 (既定は整数)。小数や負の値を持つグラフで指定する */
  valueFormat?: string;
  /** 負の値の棒と項目名が重ならないよう、項目名を軸の端へ置く */
  labelsAtEdge?: boolean;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const COLORS = ["2E6DB4", "E08A2E", "4A9B5F", "B54A4A", "7B5EA7", "8C6D3F", "C45B9C", "6E6E6E", "3FA7B5", "A8A23A"];

function chartXml(c: ChartPart): string {
  const series = c.valRefs.map((ref, i) => `
      <c:ser><c:idx val="${i}"/><c:order val="${i}"/>
        <c:tx><c:v>${esc(c.seriesNames[i] ?? `系列${i + 1}`)}</c:v></c:tx>
        <c:spPr><a:solidFill><a:srgbClr val="${COLORS[i % COLORS.length]}"/></a:solidFill></c:spPr>
        <c:invertIfNegative val="0"/>
        <c:cat><c:strRef><c:f>${esc(c.catRef)}</c:f><c:strCache><c:ptCount val="${c.catCache.length}"/>${c.catCache.map((v, p) => `<c:pt idx="${p}"><c:v>${esc(v)}</c:v></c:pt>`).join("")}</c:strCache></c:strRef></c:cat>
        <c:val><c:numRef><c:f>${esc(ref)}</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="${c.valCaches[i].length}"/>${c.valCaches[i].map((v, p) => (v === null ? "" : `<c:pt idx="${p}"><c:v>${v}</c:v></c:pt>`)).join("")}</c:numCache></c:numRef></c:val>
      </c:ser>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <c:roundedCorners val="0"/>
  <c:chart>
    <c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="1200" b="1"/></a:pPr><a:r><a:rPr lang="ja-JP" sz="1200" b="1"/><a:t>${esc(c.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>
    <c:autoTitleDeleted val="0"/>
    <c:plotArea><c:layout/>
      <c:barChart><c:barDir val="bar"/><c:grouping val="${c.stacked ? "percentStacked" : "clustered"}"/><c:varyColors val="0"/>${series}
        ${c.stacked ? '<c:overlap val="100"/>' : ""}<c:gapWidth val="60"/><c:axId val="5001"/><c:axId val="5002"/>
      </c:barChart>
      <c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="maxMin"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:numFmt formatCode="General" sourceLinked="0"/><c:tickLblPos val="${c.labelsAtEdge ? "low" : "nextTo"}"/><c:crossAx val="5002"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/></c:catAx>
      <c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:majorGridlines/><c:numFmt formatCode="${c.valueFormat ?? (c.stacked ? "0%" : "#,##0")}" sourceLinked="0"/><c:tickLblPos val="nextTo"/><c:crossAx val="5001"/><c:crosses val="max"/><c:crossBetween val="between"/></c:valAx>
    </c:plotArea>
    ${c.stacked ? '<c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>' : ""}
    <c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/>
  </c:chart>
</c:chartSpace>`;
}

const anchorXml = (c: ChartPart, i: number) => `
  <xdr:twoCellAnchor editAs="oneCell">
    <xdr:from><xdr:col>${c.anchor.col}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${c.anchor.row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>
    <xdr:to><xdr:col>${c.anchor.col + c.anchor.cols}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${c.anchor.row + c.anchor.rows}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>
    <xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i + 2}" name="グラフ ${i + 1}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr>
      <xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rIdChart${i + 1}"/></a:graphicData></a:graphic>
    </xdr:graphicFrame><xdr:clientData/>
  </xdr:twoCellAnchor>`;

/** 子要素の順序 (CT_Worksheet) で drawing より後に来る要素 */
const AFTER_DRAWING = ["<legacyDrawing", "<legacyDrawingHF", "<drawingHF", "<picture", "<oleObjects", "<controls", "<webPublishItems", "<tableParts", "<extLst"];

export async function injectCharts(xlsx: Buffer, charts: ChartPart[]): Promise<Buffer> {
  const zip = await JSZip.loadAsync(xlsx);
  const bySheet = new Map<string, { chart: ChartPart; n: number }[]>();
  charts.forEach((chart, i) => {
    const list = bySheet.get(chart.sheetFile) ?? [];
    list.push({ chart, n: i + 1 });
    bySheet.set(chart.sheetFile, list);
  });
  let ct = await zip.file("[Content_Types].xml")!.async("string");
  let drawingNo = 0;
  for (const [sheetFile, list] of bySheet) {
    drawingNo += 1;
    for (const { chart, n } of list) {
      zip.file(`xl/charts/chart${n}.xml`, chartXml(chart));
      ct = ct.replace("</Types>", `<Override PartName="/xl/charts/chart${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/></Types>`);
    }
    zip.file(`xl/drawings/drawing${drawingNo}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${list.map(({ chart }, i) => anchorXml(chart, i).replace(`rIdChart${i + 1}`, `rIdChart${i + 1}`)).join("")}
</xdr:wsDr>`);
    zip.file(`xl/drawings/_rels/drawing${drawingNo}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(({ n }, i) => `<Relationship Id="rIdChart${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart${n}.xml"/>`).join("")}</Relationships>`);
    ct = ct.replace("</Types>", `<Override PartName="/xl/drawings/drawing${drawingNo}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>`);
    const relsPath = `xl/worksheets/_rels/${sheetFile}.rels`;
    const relId = "rIdDrawing1";
    const rel = `<Relationship Id="${relId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${drawingNo}.xml"/>`;
    const existing = zip.file(relsPath);
    if (existing) {
      const text = await existing.async("string");
      zip.file(relsPath, text.replace("</Relationships>", `${rel}</Relationships>`));
    } else {
      zip.file(relsPath, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rel}</Relationships>`);
    }
    const sheetPath = `xl/worksheets/${sheetFile}`;
    let sheetXml = await zip.file(sheetPath)!.async("string");
    if (!/xmlns:r=/.test(sheetXml.slice(0, 600))) sheetXml = sheetXml.replace("<worksheet ", '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
    const tag = `<drawing r:id="${relId}"/>`;
    const pos = AFTER_DRAWING.map((t) => sheetXml.indexOf(t)).filter((p) => p >= 0).sort((a, b) => a - b)[0];
    sheetXml = pos === undefined ? sheetXml.replace("</worksheet>", `${tag}</worksheet>`) : sheetXml.slice(0, pos) + tag + sheetXml.slice(pos);
    zip.file(sheetPath, sheetXml);
  }
  zip.file("[Content_Types].xml", ct);
  for (const f of Object.values(zip.files)) f.date = FILE_DATE;
  return Buffer.from(await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}
