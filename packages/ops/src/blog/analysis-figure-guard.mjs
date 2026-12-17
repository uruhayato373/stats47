/**
 * 問いの分析の図 (analysis:draft や分析の専用スクリプトが描いた 4:5 の型の画像) を、
 * 図の一括の描き直し (generate-article-charts.ts) が旧形式で上書きしないための判定。
 * 一括の描き直しは data/*.json の chartType から汎用の変換で描くので、スロープや分析固有の軸を持つ図は崩れる。
 * 分析の図は分析の台帳 (npm run analysis:draft) から作り直す。
 */
const ANALYSIS_GENERATOR = /^\.claude\/scripts\/analysis\//;
export const hasTypeImageMark = (svg) => typeof svg === "string" && /data-image-template="/.test(svg);

/**
 * @param {{ source: unknown, svg: string|null, hasAnalysisSummary: boolean }} input
 *  source: <name>.source.json の中身。svg: 今の <name>.svg。hasAnalysisSummary: data に analysis-summary.json があるか
 * 分析の図 = 出典の generatedBy が分析のスクリプト、または分析の出力 (analysis-summary.json) を持つ記事で、今の図が型の画像の印を持つ
 */
export function isAnalysisFigure({ source, svg, hasAnalysisSummary }) {
  const generatedBy = source && typeof source === "object" ? source.generatedBy : undefined;
  if (typeof generatedBy === "string" && ANALYSIS_GENERATOR.test(generatedBy)) return true;
  return hasAnalysisSummary && hasTypeImageMark(svg);
}
