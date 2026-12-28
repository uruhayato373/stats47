import { buildMunicipalityEntityPolicy } from '@stats47/area';
import { describe, expect, it } from 'vitest';

import { buildCityProducerRows, cityProducersLead } from '../build-city-producers';

const { entities } = buildMunicipalityEntityPolicy();
const row = (areaName: string, total: number, individual = total) => ({ areaName, total, individual });

describe('buildCityProducerRows', () => {
  it('旧市区町村の行を捨て、県内の順位を付ける', () => {
    const rows = buildCityProducerRows(entities, [row('全国', 999), row('愛知県', 30), row('愛知県_豊田市', 20, 18), row('愛知県_豊田市_豊田市', 15), row('愛知県_岡崎市', 10)], '2020');
    expect(rows.get('23211')).toEqual({ yearCode: '2020', total: 20, individual: 18, prefectureTotal: 30, prefectureRank: 1, prefectureCityCount: 2 });
    expect(rows.get('23202')?.prefectureRank).toBe(2);
  });

  it('海区で分かれる市は足し、振興局の下の市町村も拾う', () => {
    const rows = buildCityProducerRows(
      entities,
      [row('福岡県', 7), row('福岡県_東シナ海区', 3), row('福岡県_東シナ海区_北九州市', 3), row('福岡県_瀬戸内海区_北九州市', 4), row('北海道', 12), row('北海道_北海道太平洋北区_渡島総合振興局_八雲町（北海道太平洋北区）', 2), row('北海道_北海道日本海北区_渡島総合振興局_八雲町（北海道日本海北区）', 1), row('北海道_北海道太平洋北区_渡島総合振興局_函館市', 5), row('北海道_石狩振興局_札幌市', 4)],
      '2023'
    );
    expect(rows.get('40100')?.total).toBe(7);
    expect(rows.get('01202')?.total).toBe(5);
    expect(rows.get('01346')?.total).toBe(3);
  });

  it('市区町村の和が県の計と合わなければ止める', () => {
    expect(() => buildCityProducerRows(entities, [row('愛知県', 31), row('愛知県_豊田市', 20)], '2020')).toThrow('do not add up');
  });

  it('頭の文は、ある産業だけを書く', () => {
    const farming = { yearCode: '2020', total: 1994, individual: 1944, prefectureTotal: 26893, prefectureRank: 3, prefectureCityCount: 54 };
    expect(cityProducersLead({ farming, fishing: null }, '豊田市', '愛知県')).toBe('豊田市の農業経営体は2020年に1,994で、愛知県で経営体がある54市区町村のうち3番目の多さです。');
    expect(cityProducersLead({ farming: null, fishing: { ...farming, prefectureRank: 1 } }, '函館市', '北海道')).toContain('1番目の多さ');
  });
});
