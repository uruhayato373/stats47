import { describe, expect, it } from 'vitest';

import { METRICS_REGISTRY } from '../registry';
import { isCapitalCityValueMetric } from './resolve-metric-provenance';

const check = (key: string) => isCapitalCityValueMetric(METRICS_REGISTRY[key]!, METRICS_REGISTRY);

describe('isCapitalCityValueMetric', () => {
  it('家計調査の品目別の指標は県庁所在市の値とみなす', () => {
    expect(check('natto-consumption-expenditure')).toBe(true);
  });

  it('社会・人口統計体系経由の家計調査の指標も県庁所在市の値とみなす', () => {
    expect(check('actual-income-worker-households-per-month')).toBe(true);
  });

  it('県庁所在市の表の写像を宣言した指標だけを県庁所在市の値とみなす。県コードを直すだけの写像は県全体の値のまま', () => {
    const base = METRICS_REGISTRY['total-population']!;
    const withRemap = (areaRemap: 'capital-city-code' | 'single-prefecture-region' | 'prefecture-code-offset-2') =>
      isCapitalCityValueMetric({ ...base, source: { kind: 'estat', statsDataId: '0000000000', areaRemap } }, METRICS_REGISTRY);
    expect(withRemap('capital-city-code')).toBe(true);
    expect(withRemap('single-prefecture-region')).toBe(false);
    expect(withRemap('prefecture-code-offset-2')).toBe(false);
  });

  it('家計調査以外の指標は県全体の値のまま', () => {
    expect(check('total-population')).toBe(false);
  });
});
