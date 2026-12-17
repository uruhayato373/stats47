import fs from "node:fs";
import path from "node:path";

/**
 * 問いの分析の図 (analysis:draft や分析の専用スクリプトが描いた 4:5 の型の画像) を、
 * 図の一括の描き直し (generate-article-charts.ts) が旧形式で上書きしないための判定。
 * 一括の描き直しは data/*.json の chartType から汎用の変換で描くので、スロープや分析固有の軸を持つ図は崩れる。
 * 分析の図は分析の台帳 (npm run analysis:draft) から作り直す。
 */
export const hasTypeImageMark = (svg) => typeof svg === "string" && /data-image-template="/.test(svg);

/**
 * @param {{ source: unknown, svg: string|null, hasAnalysisSummary: boolean, generatorDir: string }} input
 *  generatorDir: 分析の図を描くスクリプトの置き場 (呼び出し側が渡す)。source: <name>.source.json の中身。svg: 今の <name>.svg。hasAnalysisSummary: data に analysis-summary.json があるか
 * 分析の図 = 出典の generatedBy が分析のスクリプト、または分析の出力 (analysis-summary.json) を持つ記事で、今の図が型の画像の印を持つ
 */
export function isAnalysisFigure({ source, svg, hasAnalysisSummary, generatorDir }) {
  const generatedBy = source && typeof source === "object" ? source.generatedBy : undefined;
  if (typeof generatedBy === "string" && generatedBy.startsWith(generatorDir)) return true;
  return hasAnalysisSummary && hasTypeImageMark(svg);
}

const readIfExists = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);

/** 記事の data/ にある図のデータを、一括で描き直してよいもの (redraw) と分析の図 (keep) に分ける */
export function splitAnalysisFigures(dataDir, jsonFiles, generatorDir) {
  const hasAnalysisSummary = fs.existsSync(path.join(dataDir, "analysis-summary.json"));
  const redraw = [];
  const keep = [];
  for (const file of jsonFiles) {
    if (file === "analysis-summary.json") continue;
    const base = path.join(dataDir, file.replace(/\.json$/, ""));
    const sourceText = readIfExists(`${base}.source.json`);
    let source = null;
    try { source = sourceText ? JSON.parse(sourceText) : null; } catch { /* 壊れた source.json は判定に使わない */ }
    (isAnalysisFigure({ source, svg: readIfExists(`${base}.svg`), hasAnalysisSummary, generatorDir }) ? keep : redraw).push(file);
  }
  return { redraw, keep };
}
