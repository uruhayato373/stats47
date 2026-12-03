// 意図: Geo のコンテンツ ID (geo-NNN) の対応が台帳をまたいで崩れたら、npm run business-plan:check が落とせること。
import { describe, expect, it } from 'vitest';

import analysesLedger from '../../../../../data/geo/analyses/analyses.json';
import lifecycleLedger from '../../../../../data/geo/analyses/content-lifecycle.json';
import { GEO_ANALYSES } from '../analyses';
import { GEO_CONTENT_LIFECYCLE } from '../content-lifecycle';
import {
  GEO_BASELINE_ANALYSIS,
  GEO_LIFECYCLE_ALL_ANALYSES,
  GEO_LIFECYCLE_ANALYSES,
} from '../lifecycle-analyses';
import {
  validateGeoAnalyses,
  validateGeoContentIds,
  validateGeoContentLifecycle,
} from '../validate';

const realInput = {
  lifecycleContentKeys: Object.keys(lifecycleLedger.contents),
  baselineContentId: lifecycleLedger.baselineAnalysis.contentId,
  analyses: Object.entries(analysesLedger.analyses).map(([id, analysis]) => ({
    id,
    contentId: analysis.contentId,
  })),
};

describe('validateGeoContentIds (ライフサイクルの contentId と分析の contentId の対応)', () => {
  it('台帳の実データは、全キーが基準分析か分析の contentId で、分析どうしで重ならない', () => {
    expect(validateGeoContentIds(realInput)).toEqual([]);
  });

  it('基準分析にも分析にも無い contentId がライフサイクルにあれば落とす', () => {
    const errors = validateGeoContentIds({
      ...realInput,
      lifecycleContentKeys: [...realInput.lifecycleContentKeys, 'geo-999'],
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('geo-999');
  });

  it('基準分析の contentId は分析に無くても通る', () => {
    expect(realInput.analyses.some((a) => a.contentId === realInput.baselineContentId)).toBe(false);
    expect(
      validateGeoContentIds({ ...realInput, lifecycleContentKeys: [realInput.baselineContentId] })
    ).toEqual([]);
  });

  it('分析どうしで contentId が重なれば落とす', () => {
    const [first, second, ...rest] = realInput.analyses;
    const errors = validateGeoContentIds({
      ...realInput,
      analyses: [first, { ...second, contentId: first.contentId }, ...rest],
    });
    expect(errors.some((error) => error.includes('重複'))).toBe(true);
  });
});

describe('Geo の機械検査を実データに当てる', () => {
  it('ライフサイクルは基準 1 + 空間分析 3 で、公開順が 1〜4 の並びになる', () => {
    expect(GEO_CONTENT_LIFECYCLE).toHaveLength(4);
    expect(
      GEO_CONTENT_LIFECYCLE.map((content) => content.launch.order).sort((a, b) => a - b)
    ).toEqual([1, 2, 3, 4]);
    expect(validateGeoContentLifecycle(GEO_CONTENT_LIFECYCLE, GEO_LIFECYCLE_ALL_ANALYSES)).toEqual([]);
  });

  it('ライフサイクルの契約 (テーマ・有料面・公開ゲート・評価窓) が欠ければ落とす', () => {
    const [first, ...rest] = GEO_CONTENT_LIFECYCLE;
    const broken = [{ ...first, themeKeys: [], publicationGates: first.publicationGates.slice(0, 2) }, ...rest];
    const errors = validateGeoContentLifecycle(broken, GEO_LIFECYCLE_ALL_ANALYSES);
    expect(errors.some((error) => error.includes('themeKeys'))).toBe(true);
    expect(errors.some((error) => error.includes('publicationGates'))).toBe(true);
  });

  it('Geo公開集合へ単一指標を混ぜず、証拠階段のある空間分析だけを許可する', () => {
    expect(GEO_LIFECYCLE_ANALYSES).toHaveLength(3);
    expect(GEO_LIFECYCLE_ANALYSES).not.toContain(GEO_BASELINE_ANALYSIS);
    for (const analysis of GEO_LIFECYCLE_ANALYSES) {
      const calculationInputs = analysis.sourceLayers.filter(
        (layer) => layer.role === 'calculation-input'
      );
      expect(analysis.analysisKind).toBe('spatial-cross');
      expect(calculationInputs.length).toBeGreaterThanOrEqual(2);
      expect(calculationInputs.map((layer) => layer.geometry)).toEqual(
        expect.arrayContaining([expect.stringMatching(/^(mesh|point|polygon)$/)])
      );
      expect(analysis.r2Key).toMatch(/^app\/geo\//);
      expect(analysis.evidenceManifestKey).toMatch(/\/manifest\.json$/);
      expect(analysis.detailR2KeyPattern).toContain('/pref/{NN}.json');
    }
    expect(validateGeoAnalyses(GEO_LIFECYCLE_ALL_ANALYSES)).toEqual([]);
    expect(GEO_ANALYSES.length).toBeGreaterThanOrEqual(GEO_LIFECYCLE_ANALYSES.length);
  });
});
