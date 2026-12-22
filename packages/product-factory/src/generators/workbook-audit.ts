/**
 * 販売前の Excel を「中身の値」以外の面で検査する (DATA-PACK-ROLLOUT-01 PHASE 13)。
 * 値と数式の検算は workbook-verify.ts が持つ。ここは購入者に渡してはいけないもの・壊れたものが無いかだけを見る。
 *
 * - 外部ブックへのリンク・マクロ・コメント・隠しシート・作業用シートが無い
 * - キャッシュ値のエラーは #N/A (グラフに描かない印) だけ。#REF! などは無い。数式に外部ブック参照 ([..]) が無い
 * - グラフはグラフ部品 (xl/charts) で、固定画像 (xl/media) ではない
 * - 地域の選択セルに入力規則がある。地域コードは 5 桁の文字列 (先頭ゼロを保つ)
 * - 文書のプロパティに作成者 stats47 以外の名前が無い。開いたときに再計算する指定がある
 */
import ExcelJS from "exceljs";
import JSZip from "jszip";

export const ALLOWED_SHEETS = ["比較", "データ", "構成データ", "構成", "出典", "使い方", "構成元"] as const;

export interface WorkbookAudit {
  readonly checks: number;
  readonly failures: readonly string[];
}

export async function auditWorkbook(buffer: Buffer, expectCharts: number): Promise<WorkbookAudit> {
  const failures: string[] = [];
  let checks = 0;
  const ok = (cond: boolean, msg: string) => { checks += 1; if (!cond) failures.push(msg); };
  const zip = await JSZip.loadAsync(buffer);
  const names = Object.keys(zip.files);
  ok(!names.some((n) => n.startsWith("xl/externalLinks/")), "外部ブックへのリンク (xl/externalLinks) がある");
  ok(!names.some((n) => /vbaProject|\.bin$/i.test(n)), "マクロ (vbaProject) がある");
  ok(!names.some((n) => /^xl\/comments|threadedComments|^xl\/persons/.test(n)), "コメント・メモがある");
  ok(!names.some((n) => n.startsWith("xl/media/")), "固定画像 (xl/media) がある。グラフはグラフ部品で入れる");
  const charts = names.filter((n) => /^xl\/charts\/chart\d+\.xml$/.test(n)).length;
  ok(charts === expectCharts, `グラフ部品が ${charts} 個 (期待 ${expectCharts})`);
  const workbookXml = await zip.file("xl/workbook.xml")!.async("string");
  ok(!/state="(hidden|veryHidden)"/.test(workbookXml), "隠しシートがある");
  ok(/fullCalcOnLoad="1"/.test(workbookXml), "開いたときに再計算する指定 (fullCalcOnLoad) が無い");
  const definedNames = [...workbookXml.matchAll(/<definedName[^>]*>([^<]*)<\/definedName>/g)].map((m) => m[1]);
  ok(!definedNames.some((d) => d.includes("[") || d.includes("#REF!")), "名前の定義に外部参照か #REF! がある");
  const core = (await zip.file("docProps/core.xml")?.async("string")) ?? "";
  const creator = core.match(/<dc:creator>([^<]*)<\/dc:creator>/)?.[1] ?? "";
  const modifier = core.match(/<cp:lastModifiedBy>([^<]*)<\/cp:lastModifiedBy>/)?.[1] ?? "";
  ok(creator === "stats47", `作成者が stats47 でない (${creator})`);
  ok(modifier === "" || modifier === "Unknown" || modifier === "stats47", `最終更新者に名前が残っている (${modifier})`);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer as unknown as ArrayBuffer);
  for (const ws of wb.worksheets) {
    ok((ALLOWED_SHEETS as readonly string[]).includes(ws.name), `想定外のシート「${ws.name}」(作業用シートを残さない)`);
    ws.eachRow({ includeEmpty: false }, (row) => row.eachCell({ includeEmpty: false }, (cell) => {
      const v = cell.value as unknown;
      if (v && typeof v === "object" && "formula" in (v as object)) {
        const f = (v as { formula: string; result?: unknown }).formula;
        if (f.includes("[") || f.includes("#REF!")) failures.push(`${ws.name}!${cell.address} の数式に外部参照か #REF! がある`);
        const res = (v as { result?: unknown }).result;
        if (res && typeof res === "object" && "error" in (res as object) && (res as { error: string }).error !== "#N/A") failures.push(`${ws.name}!${cell.address} のキャッシュ値が ${(res as { error: string }).error}`);
      } else if (v && typeof v === "object" && "error" in (v as object)) failures.push(`${ws.name}!${cell.address} がエラー値`);
      if (cell.type === ExcelJS.ValueType.Hyperlink) {
        const link = (v as { hyperlink?: string }).hyperlink ?? "";
        if (!/^https:\/\//.test(link)) failures.push(`${ws.name}!${cell.address} のリンクが https でない (${link})`);
      }
    }));
    checks += 1;
  }
  const compare = wb.getWorksheet("比較");
  ok(Boolean(compare), "「比較」シートが無い");
  if (compare) {
    const validations = (compare as unknown as { dataValidations?: { model?: Record<string, { type?: string }> } }).dataValidations?.model ?? {};
    ok(Object.values(validations).some((dv) => dv.type === "list"), "地域の選択セルに一覧の入力規則が無い");
  }
  const data = wb.getWorksheet("データ");
  ok(Boolean(data), "「データ」シートが無い");
  if (data) {
    let bad = 0;
    let rows = 0;
    data.eachRow({ includeEmpty: false }, (row, n) => {
      if (n === 1) return;
      rows += 1;
      const code = row.getCell(1).value;
      if (typeof code !== "string" || !/^\d{5}$/.test(code)) bad += 1;
    });
    ok(rows > 0 && bad === 0, `地域コードが 5 桁の文字列でない行が ${bad} 行 (先頭ゼロが落ちる)`);
  }
  return { checks, failures };
}
