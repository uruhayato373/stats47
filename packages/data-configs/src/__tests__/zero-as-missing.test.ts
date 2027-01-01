import { describe, expect, it } from 'vitest';

import { shapeForPrefecture } from '../ingest/shape';
import { buildRecipe, parseRecipe } from '../recipe';
import { listAllMetrics } from '../registry';
import type { MetricConfig } from '../types';

const config = listAllMetrics().find((m) => m.key === 'avg-age-skilled-labor-prefecture') as MetricConfig;
const without = { ...config, source: { ...config.source, zeroAsMissing: undefined } } as MetricConfig;
const values = [
  { '@area': '33000', '@time': '2013000000', $: '0' },
  { '@area': '34000', '@time': '2013000000', $: '52.1' },
];

describe('zeroAsMissing', () => {
  it('職員のいない県の 0 を最下位の値にせず、値なしとして順位から外す', () => {
    const rows = shapeForPrefecture(config, values).rows;
    expect(rows.map((r) => [r.areaCode, r.value, r.rank])).toEqual([['33000', null, null], ['34000', 52.1, 1]]);
  });

  it('宣言の無い指標の 0 は実際の値のまま残す', () => {
    expect(shapeForPrefecture(without, values).rows[0]?.value).toBe(0);
  });

  it('宣言を足すとレシピが変わり、取り込み直しの対象になる', () => {
    expect(buildRecipe(config).configHash).not.toBe(buildRecipe(without).configHash);
    const recipe = buildRecipe(config);
    expect(parseRecipe(JSON.parse(JSON.stringify(recipe)))?.ops?.zeroAsMissing).toBe(true);
  });
});
