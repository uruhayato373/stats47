import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BUSINESS_PLAN_METRICS, buildKpiTree } from '../catalog';
import {
  BUSINESS_PLAN_KPI_TIERS,
  BUSINESS_PLAN_MEASUREMENT_STATUSES,
} from '../types';

describe('KPI の定義 (data/business-plan/plan/metrics.json) と読み込み口', () => {
  it('metric の id は重複せず、計測状況と KPI の階層は決められた語だけを使う', () => {
    const ids = BUSINESS_PLAN_METRICS.map((metric) => metric.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const metric of BUSINESS_PLAN_METRICS) {
      expect(BUSINESS_PLAN_MEASUREMENT_STATUSES).toContain(metric.measurementStatus);
      if (metric.kpiTier) expect(BUSINESS_PLAN_KPI_TIERS).toContain(metric.kpiTier);
    }
  });

  it('週次収益NSMと地域意思決定の先行指標を混在させない', () => {
    expect(
      BUSINESS_PLAN_METRICS.find((item) => item.id === 'weekly-revenue')?.role
    ).toBe('north-star');
    expect(
      BUSINESS_PLAN_METRICS.find((item) => item.id === 'regional-decision-sessions')
    ).toMatchObject({ role: 'input', measurementStatus: 'not-instrumented' });
  });

  it('KPI ツリーは NSM を 1 つだけ先頭に置き、nsm → driver → guardrail の順に並べる', () => {
    const tree = buildKpiTree(BUSINESS_PLAN_METRICS);
    expect(tree.filter((node) => node.tier === 'nsm')).toHaveLength(1);
    expect(tree[0].tier).toBe('nsm');
    const order = ['nsm', 'driver', 'guardrail'];
    const tiers = tree.map((node) => order.indexOf(node.tier));
    expect(tiers).toEqual([...tiers].sort((a, b) => a - b));
    expect(tree.map((node) => node.id)).toEqual(
      BUSINESS_PLAN_METRICS.filter((metric) => metric.kpiTier)
        .sort((a, b) => order.indexOf(a.kpiTier!) - order.indexOf(b.kpiTier!))
        .map((metric) => metric.id)
    );
  });

  it('生成物 data/business-plan/kpi-tree.json は metrics.json から作る KPI ツリーと一致する', () => {
    const generated = JSON.parse(
      readFileSync(new URL('../../../../../data/business-plan/kpi-tree.json', import.meta.url), 'utf8')
    );
    expect(generated.nodes).toEqual(buildKpiTree(BUSINESS_PLAN_METRICS));
  });
});
