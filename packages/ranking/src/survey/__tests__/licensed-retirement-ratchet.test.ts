import { describe, expect, it } from 'vitest';
import { METRICS_REGISTRY } from '@stats47/data-configs';
import ratchet from '../../../../../.claude/config/survey-taxonomy-ratchet.json';
import { GONE_RANKING_KEYS } from '../../config/gone-ranking-keys';
import { RANKING_SLUG_REDIRECTS } from '../../../../../apps/web/src/config/ranking-redirects';
import { resolveSurveyLinkage } from '../../builders/build-ranking-item-from-metric';
import { resolveSurveyTaxonomy } from '../survey-taxonomy';

describe('approved KSJ retirement taxonomy baseline', () => {
  const adjustment = ratchet.rankingBaselineAdjustment;

  it('accounts only for the exact retired rankings and real non-survey registries', () => {
    expect(adjustment.retiredResolvedKeys).toHaveLength(9);
    expect(new Set(adjustment.retiredResolvedKeys).size).toBe(9);
    for (const key of adjustment.retiredResolvedKeys) {
      expect(METRICS_REGISTRY[key].isActive).toBe(false);
      expect(GONE_RANKING_KEYS.has(key)).toBe(true);
    }
    expect(adjustment.officialRegistryKeys).toEqual([
      'roadside-station-count', 'fishing-port-count-ksj',
    ]);
    for (const key of adjustment.officialRegistryKeys) {
      const metric = METRICS_REGISTRY[key];
      expect(metric.isActive).toBe(true);
      expect(metric.source).toMatchObject({ kind: 'external', fetcherKey: 'manual' });
      expect(resolveSurveyTaxonomy({ metricKeys: [key] }, METRICS_REGISTRY).surveys).toEqual([]);
    }
  });

  it('does not lower the floor beyond the evidenced population change', () => {
    const active = adjustment.previousActiveMetrics - adjustment.retiredResolvedKeys.length;
    const resolved = adjustment.previousActiveResolved
      - adjustment.retiredResolvedKeys.length - adjustment.officialRegistryKeys.length;
    expect(ratchet.ranking.minActiveResolved).toBeGreaterThanOrEqual(resolved);
    expect(ratchet.ranking.minActiveCoveragePct)
      .toBeGreaterThanOrEqual(Number((100 * resolved / active).toFixed(2)));
  });
});

describe('ranking taxonomy follow-up retirements', () => {
  const followUps = ratchet.rankingBaselineFollowUps;

  it('lowers the floor only by the retired keys, each inactive and redirected to an active ranking', () => {
    let floor = followUps[0].previousMinActiveResolved;
    for (const step of followUps) {
      expect(step.previousMinActiveResolved).toBe(floor);
      for (const key of step.retiredResolvedKeys) {
        expect(METRICS_REGISTRY[key].isActive).toBe(false);
        const target = (step.redirectTo as Record<string, string>)[key];
        expect(RANKING_SLUG_REDIRECTS[key]).toBe(target);
        expect(METRICS_REGISTRY[target].isActive).toBe(true);
      }
      floor -= step.retiredResolvedKeys.length;
    }
    // 週次の監査が実数まで引き上げるので、撤去で下げた分を下回らないことだけを見る
    expect(ratchet.ranking.minActiveResolved).toBeGreaterThanOrEqual(floor);
  });
});

describe('survey scope correction (SURVEY-PAGES-01)', () => {
  const correction = ratchet.surveyScopeCorrection;

  it('行政業務の集計が原典の指標だけを対象外にし、分母の調査へ結ばない', () => {
    expect(correction.metricKeys).toHaveLength(10);
    for (const key of correction.metricKeys) {
      const metric = METRICS_REGISTRY[key];
      expect(metric.isActive, key).toBe(true);
      expect(metric.surveyScope, key).toBe('not-applicable');
      expect(resolveSurveyLinkage(metric, METRICS_REGISTRY).surveyIds, key).toEqual([]);
    }
  });

  it('下限を、対象外にした分より下げない', () => {
    expect(ratchet.ranking.minActiveResolved)
      .toBeGreaterThanOrEqual(correction.previousMinActiveResolved - correction.metricKeys.length);
    expect(ratchet.theme.minResolvedMetricGroups)
      .toBeGreaterThanOrEqual(correction.previousMinResolvedMetricGroups - correction.removedResolvedMetricGroups);
    expect(ratchet.blog.minResolvedCharts)
      .toBeGreaterThanOrEqual(correction.previousMinResolvedBlogCharts - correction.removedResolvedBlogCharts);
    expect(ratchet.ranking.minActiveCoveragePct).toBe(100);
    expect(ratchet.blog.minCoveragePct).toBe(100);
  });
});
