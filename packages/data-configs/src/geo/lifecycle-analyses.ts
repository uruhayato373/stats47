import data from '../../../../data/geo/analyses/content-lifecycle.json';
import { GEO_ANALYSES, type GeoAnalysisEntry } from './analyses';
import type { GeoAnalysis } from './types';

/**
 * 公開ライフサイクル (台帳 `geo.content-lifecycle`) の対象にする分析。
 * 基準分析 (単一指標のランキングの入口) は台帳に持ち、空間分析は contents のキー (contentId) が指す分析を GEO_ANALYSES から選ぶ。
 */
export const GEO_BASELINE_ANALYSIS =
  data.baselineAnalysis as GeoAnalysis & {
    readonly analysisKind: 'baseline';
    readonly rankingKey: string;
  };

/** Geo公開面に出せる、証拠manifest付きの複数レイヤー空間分析 (contents のキーの順)。 */
export const GEO_LIFECYCLE_ANALYSES: readonly GeoAnalysisEntry[] =
  Object.keys(data.contents)
    .filter((contentId) => contentId !== GEO_BASELINE_ANALYSIS.contentId)
    .map((contentId) => {
      const analysis = GEO_ANALYSES.find((item) => item.contentId === contentId);
      if (!analysis) {
        throw new Error(`ライフサイクルの contentId に対応する Geo 分析がありません: ${contentId}`);
      }
      return analysis;
    });

/** X・note・横断比較では、基準ランキングを含む全4系列を参照する。 */
export const GEO_LIFECYCLE_ALL_ANALYSES = [
  GEO_BASELINE_ANALYSIS,
  ...GEO_LIFECYCLE_ANALYSES,
] as const satisfies readonly GeoAnalysis[];
