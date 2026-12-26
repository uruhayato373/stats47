/**
 * 購入者が持ち込む地域別 CSV を比較テンプレートの入力へ変換する (開発候補 DC-07 持ち込みCSVの比較表)。
 *
 * 直せるもの (列名の表記ゆれ・桁区切り・先頭ゼロの欠落) は直して記録し、直せないもの (地域コードの重複・
 * 一覧に無いコード・数値でない値) は変換を止めて行番号つきで返す。欠測と秘匿は 0 にしない。
 */
import { to2DigitPrefCode, to5DigitPrefCode } from "@stats47/area";

import type { CellValue, CompareArea, CompareMetric } from "./comparison-workbook";

const CODE_HEADERS = ["地域コード", "団体コード", "都道府県コード", "code", "areacode", "area_code"];
const NAME_HEADERS = ["地域名", "都道府県", "都道府県名", "市区町村名", "name", "areaname", "area_name"];
const MISSING = new Set(["", "-", "－", "…", "...", "na", "n/a", "欠測"]);
const SUPPRESSED = new Set(["x", "秘匿", "χ"]);

export interface CsvImportResult {
  readonly metrics: CompareMetric[];
  readonly fixes: string[];
  readonly errors: string[];
}

export function parseLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

const norm = (h: string) => h.replace(/^\uFEFF/, "").replace(/[\s　]/g, "").toLowerCase();

/** 先頭ゼロが落ちた都道府県コード (1000・1) と市区町村コード (1100) を 5 桁へ戻す。6 桁の団体コードは検査数字を落とす */
function normalizeCode(raw: string, areaUnit: "prefecture" | "municipality"): string | null {
  const s = raw.replace(/[^\d]/g, "");
  if (!s) return null;
  if (s.length === 5) return s;
  if (s.length === 6) return s.slice(0, 5);
  // 先頭ゼロの欠落: 県は 1〜2 桁 (1) と 4 桁 (1000)、市区町村は 4 桁 (1100)。県の部分は共通の変換に任せる
  if (areaUnit === "prefecture" && (s.length <= 2 || s.length === 4)) return to5DigitPrefCode(s);
  if (areaUnit === "municipality" && s.length === 4) return `${to2DigitPrefCode(s)}${s.slice(-3)}`;
  return null;
}

export function importAreaCsv(text: string, opts: { areas: readonly CompareArea[]; areaUnit: "prefecture" | "municipality"; year: string; source: string; units?: Readonly<Record<string, string>> }): CsvImportResult {
  const fixes: string[] = [];
  const errors: string[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
  if (lines.length < 2) return { metrics: [], fixes, errors: ["見出しと1行以上のデータが要る"] };
  const header = parseLine(lines[0]);
  const codeCol = header.findIndex((h) => CODE_HEADERS.includes(norm(h)));
  if (codeCol < 0) return { metrics: [], fixes, errors: [`地域コードの列が無い (見出し: ${header.join(" / ")})`] };
  if (header[codeCol] !== "地域コード") fixes.push(`列名「${header[codeCol]}」を地域コードとして読んだ`);
  const nameCol = header.findIndex((h) => NAME_HEADERS.includes(norm(h)));
  const valueCols = header.map((h, i) => ({ h, i })).filter(({ i }) => i !== codeCol && i !== nameCol);
  if (valueCols.length === 0 || valueCols.length > 2) errors.push(`値の列は1〜2列 (見つかった列: ${valueCols.length})`);
  const known = new Map(opts.areas.map((a) => [a.code, a]));
  const seen = new Map<string, number>();
  const values = valueCols.map(() => ({} as Record<string, CellValue>));
  lines.slice(1).forEach((line, idx) => {
    const row = idx + 2;
    const cells = parseLine(line);
    const raw = cells[codeCol] ?? "";
    const code = normalizeCode(raw, opts.areaUnit);
    if (!code) { errors.push(`${row}行目: 地域コード「${raw}」を読めない`); return; }
    if (code !== raw) fixes.push(`${row}行目: 地域コード「${raw}」を「${code}」に直した`);
    if (!known.has(code)) { errors.push(`${row}行目: 地域コード ${code} が地域一覧に無い`); return; }
    if (seen.has(code)) { errors.push(`${row}行目: 地域コード ${code} が ${seen.get(code)}行目と重複`); return; }
    seen.set(code, row);
    if (nameCol >= 0 && cells[nameCol] && cells[nameCol] !== known.get(code)!.name) errors.push(`${row}行目: 地域名「${cells[nameCol]}」がコード ${code} の「${known.get(code)!.name}」と違う`);
    valueCols.forEach(({ i }, k) => {
      const v = (cells[i] ?? "").replace(/[,，]/g, "");
      if (MISSING.has(v.toLowerCase())) values[k][code] = null;
      else if (SUPPRESSED.has(v.toLowerCase())) values[k][code] = "suppressed";
      else if (/^-?\d+(\.\d+)?$/.test(v)) {
        if (v !== (cells[i] ?? "")) fixes.push(`${row}行目: 「${cells[i]}」の桁区切りを外した`);
        values[k][code] = Number(v);
      } else errors.push(`${row}行目: 「${header[i]}」の値「${cells[i]}」が数値・欠測・秘匿のどれでもない`);
    });
  });
  if (errors.length) return { metrics: [], fixes, errors };
  const metrics: CompareMetric[] = valueCols.map(({ h }, k) => {
    const m = h.match(/^(.*?)[(（]([^)）]+)[)）]$/);
    const label = m ? m[1].trim() : h;
    const unit = m ? m[2].trim() : opts.units?.[h] ?? "";
    if (!unit) errors.push(`「${h}」の単位が無い (見出しに「(単位)」を付けるか units で渡す)`);
    return { key: `csv-${k + 1}`, label, unit, year: opts.year, source: opts.source, mode: "real", values: values[k] };
  });
  return errors.length ? { metrics: [], fixes, errors } : { metrics, fixes, errors };
}
