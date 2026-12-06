import type { GeoAnalysis, GeoContentLifecycle } from './types';

/**
 * Geo 分析の機械検査 (入力レイヤー・空間演算・主指標・レイヤーの役割・spatial-cross の入力と R2 契約・manifest の対)。
 * 返すのはエラー文の配列で、空なら通る。呼び出し側 (packages/data-configs/scripts/validate-business-plan.ts) が対象の集合を決める。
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

/**
 * コンテンツ ID (geo-NNN) の整合。台帳 `geo.content-lifecycle` の contents のキーは、基準分析 (baselineAnalysis.contentId) か
 * `geo.analyses` の分析の contentId のどれかでなければならず、分析どうしで contentId は重ならない。
 * 参照の検査 (check-datasets の refs) は台帳をまたぐ ID の存在を見られないので、ここで見る。
 */
export function validateGeoContentIds(input: {
  readonly lifecycleContentKeys: readonly string[];
  readonly baselineContentId: string;
  readonly analyses: readonly Pick<GeoAnalysis, 'id' | 'contentId'>[];
}): string[] {
  const errors: string[] = [];
  const seen = new Map<string, string>();
  for (const analysis of input.analyses) {
    const owner = seen.get(analysis.contentId);
    if (owner !== undefined) {
      errors.push(
        `geo.analyses: contentId ${analysis.contentId} が ${owner} と ${analysis.id} で重複しています`
      );
    }
    seen.set(analysis.contentId, analysis.id);
  }
  for (const key of input.lifecycleContentKeys) {
    if (key !== input.baselineContentId && !seen.has(key)) {
      errors.push(
        `geo.content-lifecycle: contents のキー ${key} が基準分析にも Geo 分析の contentId にもありません`
      );
    }
  }
  return errors;
}

/**
 * 公開ライフサイクルの各コンテンツの機械検査 (分析との対応・canonical の形・テーマ・有料面・公開ゲート・公開計画・公開順の一意)。
 * 返すのはエラー文の配列で、空なら通る。
 */
export function validateGeoContentLifecycle(
  lifecycle: readonly GeoContentLifecycle[],
  analyses: readonly GeoAnalysis[]
): string[] {
  const errors: string[] = [];
  const analysisById = new Map(analyses.map((analysis) => [analysis.id, analysis]));
  const orders = new Set<number>();
  const contentIds = new Set<string>();
  for (const content of lifecycle) {
    if (contentIds.has(content.contentId)) {
      errors.push(`geoContent:${content.contentId}: contentId が重複しています`);
    }
    contentIds.add(content.contentId);
    if (orders.has(content.launch.order)) {
      errors.push(`geoContent:${content.contentId}: launch.order が重複しています`);
    }
    orders.add(content.launch.order);
    const analysis = analysisById.get(content.analysisId);
    if (!analysis) {
      errors.push(`geoContent:${content.contentId}: analysis が未定義です`);
    }
    const expectedCanonicalPath =
      analysis?.analysisKind === 'baseline'
        ? `/ranking/${analysis.rankingKey}`
        : `/geo/${content.analysisSlug}`;
    if (content.free.canonicalPath !== expectedCanonicalPath) {
      errors.push(
        `geoContent:${content.contentId}: canonicalPath がslugと不一致です`
      );
    }
    if (content.themeKeys.length === 0) {
      errors.push(`geoContent:${content.contentId}: themeKeys が空です`);
    }
    if (content.paid && (content.paid.priceYen <= 0 || content.paid.deliverables.length === 0)) {
      errors.push(`geoContent:${content.contentId}: 有料価値の定義が不十分です`);
    }
    if (content.publicationGates.length < 5) {
      errors.push(
        `geoContent:${content.contentId}: publicationGates が不足しています`
      );
    }
    if (
      content.launch.order < 1 ||
      content.launch.borrowedPatterns.length < 2 ||
      content.launch.surfaceOrder.length < 4 ||
      content.launch.reusableOutputs.length < 4 ||
      content.launch.evaluationWindowDays !== 28 ||
      !content.launch.successGate ||
      !content.launch.stopCondition
    ) {
      errors.push(`geoContent:${content.contentId}: launch plan が不十分です`);
    }
  }
  return errors;
}
