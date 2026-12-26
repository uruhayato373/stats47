// @vitest-environment node
import { to5DigitPrefCode } from '@stats47/area/area-code';
import { describe, expect, it } from 'vitest';

import {
  filterMunicipalityRanking,
  matchMunicipalityRanking,
  rankWithinMunicipalityKind,
} from '../filter-municipality-ranking';

const values = Array.from({ length: 120 }, (_, index) => ({
  areaCode: String(10000 + index),
  areaName: `${index < 60 ? '北海道' : '青森県'} 自治体${index}`,
  prefectureCode: index < 60 ? '01000' : '02000',
  value: 120 - index,
  rank: index + 1,
}));

describe('filterMunicipalityRanking', () => {
  it('県と自治体名で絞り込み、初期DOMへ1ページ分だけ返す', () => {
    const result = filterMunicipalityRanking(values, {
      prefectureCode: '01000',
      query: '自治体1',
      pageSize: 10,
    });
    expect(result.total).toBeGreaterThan(0);
    expect(result.rows.length).toBeLessThanOrEqual(10);
    expect(result.rows.every((row) => row.prefectureCode === '01000')).toBe(
      true
    );
  });

  it('範囲外pageを最終ページへ正規化する', () => {
    const result = filterMunicipalityRanking(values, {
      page: 999,
      pageSize: 50,
    });
    expect(result.page).toBe(3);
    expect(result.rows).toHaveLength(20);
  });
});

/** 守る意図: 全国版ページのクライアント絞り込みは、ページ送りの上限 (100 件) に切られず条件に合う全行を順位順で返す */
describe('matchMunicipalityRanking', () => {
  it('県と自治体名の両方に合う行だけを、件数を切らずに順位の順で返す', () => {
    const rows = matchMunicipalityRanking(values, {
      prefectureCode: '02000',
      query: '自治体1',
    });
    // 青森県 (index 60-119) のうち名前に「自治体1」を含むのは 100-119 の 20 件
    expect(rows.map((row) => row.rank)).toEqual(
      Array.from({ length: 20 }, (_, index) => 101 + index)
    );
  });

  it('条件が無ければ全行 (ページの上限を超える 120 件) を返す', () => {
    expect(matchMunicipalityRanking(values, {})).toHaveLength(120);
  });

  it('形の違う県コードは絞り込みに使わない (クエリの値をそのまま信じない)', () => {
    expect(matchMunicipalityRanking(values, { prefectureCode: '1' })).toHaveLength(120);
  });
});

/** 守る意図: 市・区・町・村を分けて比べるとき、種別の取り違えと、同率・県の絞り込みによる順位のずれを出さない */
describe('種別 (市・区・町・村)', () => {
  const row = (areaCode: string, areaName: string, rank: number) => ({
    areaCode,
    areaName,
    prefectureCode: to5DigitPrefCode(areaCode),
    value: 100 - rank,
    rank,
  });
  // 四日市市・十日町市は「市」、余市町は「町」、村山市は「市」。名前の途中の字で種別を決めない
  const mixed = [
    row('24202', '三重県 四日市市', 1),
    row('13101', '東京都 千代田区', 2),
    row('01408', '北海道 余市町', 3),
    row('15210', '新潟県 十日町市', 4),
    row('06208', '山形県 村山市', 4),
    row('20211', '長野県 中野市', 6),
    row('13401', '東京都 八丈町', 7),
    row('13421', '東京都 小笠原村', 8),
  ];

  it('自治体名の最後の字だけで種別を決める', () => {
    const names = (kind: '市' | '区' | '町' | '村') =>
      matchMunicipalityRanking(mixed, { kind }).map((value) => value.areaName.split(' ')[1]);
    expect(names('市')).toEqual(['四日市市', '十日町市', '村山市', '中野市']);
    expect(names('区')).toEqual(['千代田区']);
    expect(names('町')).toEqual(['余市町', '八丈町']);
    expect(names('村')).toEqual(['小笠原村']);
  });

  it('全国で同率の自治体は種別の中でも同率にし、次の順位を人数分だけ飛ばす', () => {
    expect([...rankWithinMunicipalityKind(mixed, '市').entries()]).toEqual([
      ['24202', 1],
      ['15210', 2],
      ['06208', 2],
      ['20211', 4],
    ]);
  });
});
