import { describe, expect, it } from 'vitest';

import { buildMunicipalityRankingMeta } from '../municipality-page-meta';
import { applyMunicipalityYearFormat } from '../municipality-year-format';

import type {
  MunicipalityRankingItemSnapshot,
  MunicipalityRankingValuesSnapshot,
} from '../../types/municipality-snapshot';

/**
 * 守る意図: 市区町村ランキングの年名は指標の定義の yearFormat に従う。
 * R2 の配信値には取り込み時の「2023年度」が残ることがあり、暦年の指標の題が【2023年度】と出ていた
 * (都道府県のランキングは yearFormat から年名を作るので「2023年」。MUNI-MANUFACTURING-VALUE-CHECK-01)。
 */
const item = {
  title: '製造品出荷額等',
  latestYear: { yearCode: '2023', yearName: '2023年度' },
} as MunicipalityRankingItemSnapshot;
const values = {
  yearCode: '2023',
  yearName: '2023年度',
  unit: '百万円',
  count: 1,
  values: [{ areaCode: '14130', areaName: '神奈川県 川崎市', prefectureCode: '14', value: 5_000_000, rank: 1 }],
} as MunicipalityRankingValuesSnapshot;

describe('applyMunicipalityYearFormat', () => {
  it('暦年の指標は「2023年度」を「2023年」にし、題と説明文にも反映される', () => {
    const fixed = applyMunicipalityYearFormat({ item, values }, 'calendar');
    const meta = buildMunicipalityRankingMeta(fixed.item!, fixed.values!);

    expect(fixed.item!.latestYear.yearName).toBe('2023年');
    expect(fixed.values!.yearName).toBe('2023年');
    expect(meta.title).toContain('【2023年】');
    expect(meta.title).not.toContain('年度');
    expect(meta.description.startsWith('2023年の')).toBe(true);
  });

  it('年度の指標は「2023年度」のまま', () => {
    const fixed = applyMunicipalityYearFormat({ item, values }, 'fiscal');

    expect(fixed.values!.yearName).toBe('2023年度');
    expect(fixed.item!.latestYear.yearName).toBe('2023年度');
  });

  it('時点を説明する年名は暦年の指標でも変えない', () => {
    const described = { ...values, yearName: '2023年度末（2024年3月31日）' };

    expect(applyMunicipalityYearFormat({ item: null, values: described }, 'calendar').values!.yearName).toBe(
      '2023年度末（2024年3月31日）'
    );
  });

  it('item と values のどちらかが読めなくても落ちない', () => {
    expect(applyMunicipalityYearFormat({ item: null, values: null }, 'calendar')).toEqual({ item: null, values: null });
  });
});
