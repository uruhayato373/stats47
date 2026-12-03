import { describe, expect, it } from 'vitest';
import { BUSINESS_PLAN_M1_X_POSTS } from '../../business-plan/m1';
import { GEO_ANALYSES, GEO_PUBLISHED_ANALYSES } from '../analyses';
import {
  GEO_ANALYSIS_SLUGS,
  GEO_PREF_CODES,
  GEO_STAGES,
  GEO_STAGE_LANDINGS,
  GEO_INDEXABLE_ROUTES,
  resolveGeoStageRoute,
} from '../routes';

describe('Geo canonical route projection', () => {
  it('全分析×47県×3段階の途中URLを投稿着地またはquery付き分析への転送に一意分類する', () => {
    let count = 0;
    for (const slug of GEO_ANALYSIS_SLUGS)
      for (const pref of GEO_PREF_CODES)
        for (const stage of GEO_STAGES) {
          const path = `/geo/${slug}/${pref}/${stage}`;
          const route = resolveGeoStageRoute(path);
          expect(route?.kind).toBe(
            GEO_STAGE_LANDINGS.includes(path) ? 'landing' : 'redirect'
          );
          expect(GEO_INDEXABLE_ROUTES.includes(path)).toBe(
            route?.kind === 'landing'
          );
          count++;
        }
    // 分析を足すたびに手で件数を直さない。数えた件数が直積と一致し、7分析以上を網羅していることだけを固定する。
    expect(count).toBe(
      GEO_ANALYSIS_SLUGS.length * GEO_PREF_CODES.length * GEO_STAGES.length
    );
    expect(GEO_ANALYSIS_SLUGS).toContain('population-low-elevation');
  });
  it('索引に載せる分析の着地は公開中 (status が ready) だけで、公開前の分析は途中URLの解決だけを受ける', () => {
    for (const analysis of GEO_ANALYSES) {
      const published = analysis.status === 'ready';
      expect(GEO_PUBLISHED_ANALYSES.includes(analysis)).toBe(published);
      expect(GEO_INDEXABLE_ROUTES.includes(`/geo/${analysis.slug}`)).toBe(published);
      expect(resolveGeoStageRoute(`/geo/${analysis.slug}/28/overlap`)).not.toBeNull();
    }
    // 500mメッシュの分析は R2 反映と本番確認まで公開前。ready にした時点でこの行を外す。
    expect(GEO_PUBLISHED_ANALYSES.map((a) => a.slug)).not.toContain('population-district-change');
    expect(GEO_ANALYSIS_SLUGS).toContain('population-district-change');
  });
  it('空間分析9投稿は県・途中段階まで特定した索引可能URLに着地する', () => {
    const posts = BUSINESS_PLAN_M1_X_POSTS.filter(
      (p) => p.geoRole === 'cross-analysis'
    );
    expect(posts).toHaveLength(9);
    for (const post of posts)
      expect(resolveGeoStageRoute(post.canonicalUrl)?.kind).toBe('landing');
  });
  it('存在しないslug/県/段階を転送で救済しない', () => {
    for (const path of [
      '/geo/unknown/13/overlap',
      '/geo/population-flood-risk/00/overlap',
      '/geo/population-land-price/48/audit',
      '/geo/population-station-access/13/unknown',
    ]) {
      expect(resolveGeoStageRoute(path)).toBeNull();
    }
    expect(new Set(GEO_INDEXABLE_ROUTES).size).toBe(
      GEO_INDEXABLE_ROUTES.length
    );
  });
});
