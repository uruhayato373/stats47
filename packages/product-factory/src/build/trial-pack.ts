/**
 * 販売中のデータパックを買う前に開いて確かめるためのお試し版 (2026-12-26)。
 * 販売版と同じ生成器で、選んだ指標だけの Excel・CSV・出典・利用条件を作る。公開も配布もしない (`.local/` に書くだけ)。
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import JSZip from "jszip";
import { ALL_PRODUCTS } from "../catalog/products";
import type { Dataset } from "../data/dataset";
import { PREFECTURE_CODES5 } from "../data/prefectures";
import { serializeSourcesCsv } from "../data/sources";
import { serializeDatabookCsv } from "../generators/databook-csv";
import { parseLine } from "../generators/csv-import";
import { buildDatabookXlsx } from "../generators/databook-xlsx";
import { sha256 } from "../generators/manifest";
import { renderLicenseText } from "../licenses/license-text";

/** ファイル内の日時。固定して、同じ入力から同じ SHA を作る。 */
export const TRIAL_FILE_DATE = new Date("2026-12-26T00:00:00Z");

export interface TrialPackSpec {
  readonly productId: string;
  /** 販売版の指標のうち、お試し版に入れる指標の名前 */
  readonly indicators: readonly string[];
  /** 販売版が収録する指標の数 */
  readonly fullIndicatorCount: number;
}

const rowsOf = (text: string): string[][] => text.replace(/^\uFEFF/, "").split(/\r\n/).filter(Boolean).map(parseLine);

/** 販売中の版の data.csv と SOURCES.csv から、選んだ指標を読む。販売版と同じ値・年・出典にするため、取り直さない */
export function datasetsFromSoldPack(dataCsv: string, sourcesCsv: string, names: readonly string[], category: string): Dataset[] {
  const data = rowsOf(dataCsv);
  const sources = rowsOf(sourcesCsv).slice(1);
  return names.map((name) => {
    const cols = data[0].map((h, i) => ({ m: h.match(/^(.*)（([^（）]*)・(\d{4})）$/), i })).filter((c) => c.m?.[1] === name);
    const rows = sources.filter((r) => r[1] === name);
    if (cols.length !== 1 || rows.length !== 1) throw new Error(`指標が一意に決まらない: ${name} (列${cols.length}件・出典${rows.length}件)`);
    const [, , unit, year] = cols[0].m!;
    const [surveyName, tableName, statsDataId, url, sourceYear, retrievedAt, sourceUnit, transform, notes] = rows[0];
    if (sourceYear !== year) throw new Error(`年が data.csv と SOURCES.csv で違う: ${name}`);
    const values = PREFECTURE_CODES5.map((code5) => {
      const row = data.find((r) => r[0] === code5);
      if (!row) throw new Error(`都道府県の行が無い: ${code5}`);
      const raw = row[cols[0].i];
      if (raw === "") return { code5, value: null, missing: "missing" as const };
      if (!Number.isFinite(Number(raw))) throw new Error(`数値でない値: ${name} ${code5}`);
      return { code5, value: Number(raw) };
    });
    return { indicator: name, unit, year, category, isSample: false, source: { surveyName, tableName, statsDataId, url, year: sourceYear, retrievedAt, unit: sourceUnit, transform, notes }, values };
  });
}

export function selectTrialDatasets(datasets: readonly Dataset[], names: readonly string[]): Dataset[] {
  if (names.length === 0 || new Set(names).size !== names.length) throw new Error("お試し版の指標は重複なく1件以上");
  return names.map((name) => {
    const found = datasets.filter((d) => d.indicator === name);
    if (found.length !== 1) throw new Error(`指標が一意に決まらない: ${name} (${found.length}件)`);
    return found[0];
  });
}

export async function buildTrialPack(spec: TrialPackSpec, datasets: readonly Dataset[], outDir: string): Promise<Record<string, string>> {
  const product = ALL_PRODUCTS.find((p) => p.id === spec.productId);
  if (!product) throw new Error(`商品が無い: ${spec.productId}`);
  if (existsSync(outDir)) throw new Error(`出力先が既にある (版を変える): ${outDir}`);
  const chosen = selectTrialDatasets(datasets, spec.indicators);
  if (chosen.length >= spec.fullIndicatorCount) throw new Error("お試し版が販売版の全指標を含んでいる");
  mkdirSync(outDir, { recursive: true });
  const title = `${product.name} お試し版`;
  const scope = `販売版の ${spec.fullIndicatorCount} 指標のうち ${chosen.length} 指標だけを収録した、購入前に Excel の開き方と表の形を確かめるためのファイルです。販売版の地図・PowerPoint・PDF は含みません。`;
  const sources = chosen.map((d) => d.source);
  const files: [string, string | Buffer][] = [
    ["data.csv", serializeDatabookCsv(chosen)],
    ["SOURCES.csv", serializeSourcesCsv(sources)],
    ["LICENSE-ja.txt", `※ このお試し版は未公開です。無料で配るときの利用条件は公開前に決めます。以下は販売版の利用条件です。\n\n${renderLicenseText(product.licenseId, sources)}`],
    ["README-ja.md", `# ${title}\n\n${scope}\n\n- trial.xlsx の「一覧」シートが 47 都道府県の表、分野のシートが値と順位の表です。値を書き換えると順位が計算し直されます。\n- data.csv は同じ値の CSV (UTF-8 BOM) です。\n- 出典と年は SOURCES.csv と trial.xlsx の「出典」シートにあります。欠けている値は空欄で、0 とは扱いません。\n- Excel の実機 (Windows・Mac の Microsoft 365) での表示は確認していません。\n`],
  ];
  await buildDatabookXlsx(title, chosen, join(outDir, "trial.xlsx"), { fileDate: TRIAL_FILE_DATE, notice: [`※ お試し版: ${scope}`] });
  for (const [name, body] of files) writeFileSync(join(outDir, name), body);
  const zip = new JSZip();
  const hashes: Record<string, string> = {};
  for (const name of ["trial.xlsx", ...files.map(([n]) => n)]) {
    const body = readFileSync(join(outDir, name));
    hashes[name] = sha256(body);
    zip.file(name, body, { date: TRIAL_FILE_DATE });
  }
  const archive = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  const archiveName = `${spec.productId}-trial.zip`;
  writeFileSync(join(outDir, archiveName), archive);
  hashes[archiveName] = sha256(archive);
  writeFileSync(join(outDir, "manifest.json"), `${JSON.stringify({ productId: spec.productId, kind: "trial", publicationStatus: "not-published", files: hashes }, null, 2)}\n`);
  return hashes;
}
