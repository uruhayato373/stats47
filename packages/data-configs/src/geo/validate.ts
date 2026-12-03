import type { GeoAnalysis } from './types';

/**
 * Geo 分析の機械検査 (入力レイヤー・空間演算・主指標・レイヤーの役割・spatial-cross の入力と R2 契約・manifest の対)。
 * 返すのはエラー文の配列で、空なら通る。呼び出し側 (validate-business-plan.ts) が対象の集合を決める。
 */
export function validateGeoAnalyses(analyses: readonly GeoAnalysis[]): string[] {
  const errors: string[] = [];
  for (const analysis of analyses) {
    if (analysis.sourceLayers.length === 0) {
      errors.push(`m1.analysis:${analysis.id}: sourceLayers が空です`);
    }
    if (analysis.spatialOperations.length === 0) {
      errors.push(`m1.analysis:${analysis.id}: spatialOperations が空です`);
    }
    if (!analysis.metricKeys.includes(analysis.primaryMetricKey)) {
      errors.push(
        `m1.analysis:${analysis.id}: primaryMetricKey がmetricKeys外です`
      );
    }
    for (const layer of analysis.sourceLayers) {
      if (
        (layer.role === 'calculation-input' && !layer.usedInCalculation) ||
        (layer.role === 'context-only' && layer.usedInCalculation)
      ) {
        errors.push(
          `m1.analysis:${analysis.id}: layer ${layer.id} のroleとusedInCalculationが矛盾しています`
        );
      }
    }
    const calculationInputs = analysis.sourceLayers.filter(
      (layer) => layer.role === 'calculation-input'
    );
    if (
      analysis.analysisKind === 'spatial-cross' &&
      (calculationInputs.length < 2 ||
        calculationInputs.every((layer) => layer.geometry === 'prefecture'))
    ) {
      errors.push(
        `m1.analysis:${analysis.id}: spatial-cross は複数レイヤーと空間geometryが必要です`
      );
    }
    if (
      analysis.analysisKind === 'spatial-cross' &&
      (!analysis.r2Key ||
        !analysis.evidenceManifestKey ||
        !analysis.detailR2KeyPattern)
    ) {
      errors.push(
        `m1.analysis:${analysis.id}: Geo公開にはsnapshot・manifest・県別artifact契約が必要です`
      );
    }
    if (
      Boolean(analysis.evidenceManifestKey) !==
      Boolean(analysis.detailR2KeyPattern)
    ) {
      errors.push(
        `m1.analysis:${analysis.id}: evidenceManifestKeyとdetailR2KeyPatternは同時に定義してください`
      );
    }
  }
  return errors;
}
