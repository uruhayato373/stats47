import { describe, expect, it } from 'vitest';
import { THEME_CATALOGS } from '..';

const POPULATION_DYNAMICS_CATALOG = THEME_CATALOGS['population-dynamics'];


describe('人口動態テーマの可視化構成', () => {
  it('人口の規模と増減を見せ、古い社会増減を最新の主要指標に混ぜない', () => {
    const grouped = POPULATION_DYNAMICS_CATALOG.metricGroups!.flatMap(
      (group) => group.rankingKeys
    );
    expect(grouped).toContain('population-growth-rate');
    expect(grouped).toContain('natural-increase-rate');
    expect(grouped).toContain('total-population');
    expect(grouped).not.toContain('social-increase-rate');

    const roles = new Map(
      POPULATION_DYNAMICS_CATALOG.metrics.map((metric) => [
        metric.rankingKey,
        metric.role,
      ])
    );
    expect(roles.get('population-growth-rate')).toBe('primary');
    expect(roles.get('natural-increase-rate')).toBe('secondary');
    expect(roles.get('total-population')).toBe('secondary');
  });

  it('章ごとの図を外し、増減はカードの推移で見せる', () => {
    // 2026-12-12: 県のページの高さを契約 (1280px で 6,500px) に収めるため、出生と死亡の図と母の年齢の構成比を外した。
    // 出生数はカード、死亡数と母の年齢別の出生数は全指標で見られる
    const visualCharts = POPULATION_DYNAMICS_CATALOG.charts.filter(
      (chart) => chart.componentType !== 'markdown-section'
    );
    expect(visualCharts).toEqual([]);
    expect(POPULATION_DYNAMICS_CATALOG.sections?.map((section) => section.key)).toEqual([
      'population-change', 'birth-rate-and-maternity', 'migration', 'population-trend-and-future',
    ]);
  });

  it('出生数・死亡数を率の図として戻さない', () => {
    expect(
      POPULATION_DYNAMICS_CATALOG.charts.map((chart) => chart.componentKey)
    ).not.toContain('birth-death-rate-trend');
  });
});
