import { describe, expect, it } from 'vitest';

import categories from '../../../../../data/categories/categories.json';
import { GIS_ADOPTED_DATASETS, GIS_DATASETS, resolveKsjUsageTerms } from '../datasets';
import { KSJ_ADOPTION_REVIEWS, getKsjLicensePolicy } from '../license-policy';

const reviews = Object.entries(KSJ_ADOPTION_REVIEWS);
const registered = new Set(GIS_DATASETS.map((dataset) => dataset.dataId));

describe('KSJ の採否の記録', () => {
  it('保留はすべて解除条件を持つ', () => {
    expect(reviews.filter(([, r]) => r.decision === 'hold' && !r.unlock).map(([id]) => id)).toEqual([]);
  });

  it('採用は adopted か datasets に登録され、adopted は採用と判定したものだけ', () => {
    const adopted = GIS_ADOPTED_DATASETS.map((dataset) => dataset.dataId);
    const decided = reviews.filter(([, r]) => r.decision === 'adopt').map(([id]) => id);
    expect(decided.filter((id) => !adopted.includes(id) && !registered.has(id))).toEqual([]);
    expect(adopted.filter((id) => !decided.includes(id))).toEqual([]);
  });

  it('未取得の採用データは公開の対象に入らず、分類は実在する', () => {
    const keys = new Set(categories.categories.map((category) => category.key));
    for (const dataset of GIS_ADOPTED_DATASETS) {
      expect(registered.has(dataset.dataId), dataset.dataId).toBe(false);
      expect(keys.has(dataset.stats47Category ?? ''), dataset.dataId).toBe(true);
    }
    expect(GIS_ADOPTED_DATASETS.find((d) => d.dataId === 'N13')?.sourceRedistribution).toBe('hold');
  });

  it('使い方で条件が変わる N06 は、全体の判定を緩い側へ寄せない', () => {
    const n06 = GIS_DATASETS.find((dataset) => dataset.dataId === 'N06');
    expect(getKsjLicensePolicy(n06?.license).publicStructuredOutputAllowed).toBe(false);
    expect(resolveKsjUsageTerms('N06', 'current')?.license).toBe('cc-by-4.0');
    expect(resolveKsjUsageTerms('N06', 'time-series')?.license).toBe('non-commercial');
  });
});
