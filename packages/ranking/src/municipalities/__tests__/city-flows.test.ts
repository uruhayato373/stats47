import { buildMunicipalityEntityPolicy } from '@stats47/area';
import { describe, expect, it } from 'vitest';

import { buildCityFlowDirection, cityFlowLead, cityFlowPartnerLabel, toCityFlowSection, type CityFlowPair } from '../build-city-flows';

const { entities } = buildMunicipalityEntityPolicy();
const build = (pairs: CityFlowPair[], total: number, focus = '23211') =>
  buildCityFlowDirection({ entities, pairs, totals: new Map([[focus, total]]) }).get(focus)!;
const partner = (areaCode: string, areaName: string, prefectureCode: string, value = 1) => ({ areaCode, areaName, prefectureCode, value });

describe('buildCityFlowDirection', () => {
  it('東京23区の外から見るときは、23区をまとめた行だけを数え、区の行を二重に数えない', () => {
    const direction = build([{ focus: '23211', partner: '13100', value: 30 }, { focus: '23211', partner: '13101', value: 20 }, { focus: '23211', partner: '23202', value: 40 }], 80);
    expect(direction.partners.map((row) => [row.areaCode, row.value])).toEqual([['23202', 40], ['13100', 30]]);
  });

  it('23区の中から見るときは区ごとに数え、まとめた行を捨てる', () => {
    const direction = build([{ focus: '13101', partner: '13100', value: 30 }, { focus: '13101', partner: '13102', value: 20 }], 40, '13101');
    expect(direction.partners.map((row) => row.areaCode)).toEqual(['13102']);
  });

  it('政令指定都市の区・「その他」・自分自身・0人の行は相手にしない', () => {
    const direction = build(
      [
        { focus: '23211', partner: '23101', value: 9 },
        { focus: '23211', partner: '23999', value: 9 },
        { focus: '23211', partner: '23211', value: 9 },
        { focus: '23211', partner: '23202', value: 0 },
      ],
      50
    );
    expect(direction).toEqual({ total: 50, partners: [] });
  });

  it('相手の和が総数を超えたら、二重に数えているので止める', () => {
    expect(() => build([{ focus: '23211', partner: '23202', value: 41 }], 40)).toThrow('exceed the total');
  });
});

describe('文と相手の名前', () => {
  it('別の県の市区町村には県名を付け、23区のまとめは「東京23区」と書く', () => {
    expect(cityFlowPartnerLabel(partner('23202', '愛知県 岡崎市', '23000'), '23000')).toBe('岡崎市');
    expect(cityFlowPartnerLabel(partner('13206', '東京都 府中市', '13000'), '34000')).toBe('府中市（東京都）');
    expect(cityFlowPartnerLabel(partner('13100', '東京都 特別区部', '13000'), '23000')).toBe('東京23区');
  });

  it('転入と転出の多い方と差を書き、相手が分からない節は作らない', () => {
    const inflow = { total: 100, partners: [partner('23202', '愛知県 岡崎市', '23000', 60)] };
    const outflow = { total: 130, partners: [] };
    const migration = toCityFlowSection('2025', inflow, outflow);
    expect(cityFlowLead({ commute: null, migration }, '豊田市', '23000')).toBe('2025年の引っ越しは、転入100人、転出130人で、転出が30人多くなりました。');
    expect(cityFlowLead({ commute: migration, migration: null }, '豊田市', '23000')).toContain('100人（最多は岡崎市）');
    expect(toCityFlowSection('2025', { total: 5, partners: [] }, { total: 5, partners: [] })).toBeNull();
  });
});
