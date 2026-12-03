import metricsData from '../../../../data/business-plan/plan/metrics.json';
import type { BusinessPlanMetric } from './types';

/**
 * KPI の定義の読み込み口。記録の正本は台帳 `business-plan.metrics` (data/business-plan/plan/metrics.json + Schema)。
 * ここは型を付けて export し、KPI ツリー (data/business-plan/kpi-tree.json の元) を組み立てるだけ。
 */
export const BUSINESS_PLAN_METRICS =
  metricsData.metrics as readonly BusinessPlanMetric[];

/** KPI ツリーに載る metric (NSM → 駆動KPI → ガードレールの順)。施策とレーンが参照してよい id の集合。 */
export function buildKpiTree(metrics: readonly BusinessPlanMetric[]) {
  const order = { nsm: 0, driver: 1, guardrail: 2 } as const;
  return metrics
    .filter((metric) => metric.kpiTier)
    .map((metric) => ({
      id: metric.id,
      label: metric.label,
      tier: metric.kpiTier!,
      cadence: metric.cadence,
      measurementStatus: metric.measurementStatus,
      unit: metric.unit,
      source: metric.source,
      ...(metric.kpiTarget ? { target: metric.kpiTarget } : {}),
    }))
    .sort((a, b) => order[a.tier] - order[b.tier]);
}
