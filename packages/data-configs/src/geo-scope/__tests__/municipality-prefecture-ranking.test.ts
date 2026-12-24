import { PREFECTURE_AREA_CODES } from '@stats47/area';
import { to2DigitPrefCode, to5DigitPrefCode } from '@stats47/area/area-code';
import { describe, expect, it } from 'vitest';

import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  MUNICIPALITY_PREFECTURE_RANKING_KEYS,
  isMunicipalityPrefectureRankingPage,
} from '..';
import ledger from '../../../../../data/municipalities/catalog/prefecture-ranking.json';

describe('県名×市区町村ランキングの対象指標', () => {
  it('公開中の市区町村ランキングだけを対象にする (未公開の指標の県別ページを 200 で出さない)', () => {
    const unpublished = [...MUNICIPALITY_PREFECTURE_RANKING_KEYS].filter(
      (key) => !KNOWN_MUNICIPALITY_RANKING_KEYS.has(key)
    );
    expect(unpublished).toEqual([]);
  });

  it('最新年が古いと判断して外した指標を載せない (外した記録と対象の一覧が食い違わない)', () => {
    const excluded = new Set(ledger.excluded?.map((entry) => entry.label) ?? []);
    expect([...MUNICIPALITY_PREFECTURE_RANKING_KEYS].filter((key) => excluded.has(key))).toEqual([]);
  });

  it('予定の段階の指標はまだページにしない (段階ごとに出し、4 週の判定を経てから次へ進む)', () => {
    const planned = ledger.waves.filter((wave) => wave.status === 'planned').flatMap((wave) => wave.keys);
    expect(planned.filter((key) => MUNICIPALITY_PREFECTURE_RANKING_KEYS.has(key))).toEqual([]);
  });

  it('1 つの指標は段階・順番待ち・外したもののどれか 1 か所にだけ載る', () => {
    const all = [
      ...ledger.waves.flatMap((wave) => wave.keys),
      ...ledger.queue,
      ...(ledger.excluded ?? []).map((entry) => entry.label),
    ];
    expect(all.filter((key, index) => all.indexOf(key) !== index)).toEqual([]);
  });

  it('先に出した 3 段階の指標は、全 47 県のページを持ち続ける (組の判定に変えて既存の URL を 410 にしない)', () => {
    const missing = new Set(ledger.missingPrefectures.flatMap((group) => group.keys));
    const earlier = ledger.waves.filter((wave) => ['pilot', 'wave-1', 'wave-2'].includes(wave.id)).flatMap((wave) => wave.keys);
    expect(earlier).toHaveLength(561);
    expect(earlier.filter((key) => missing.has(key))).toEqual([]);
  });

  it('値の少ない県だけページを作らず、同じ指標のほかの県は作る', () => {
    const group = ledger.missingPrefectures[0];
    const [key] = group.keys;
    const present = [...PREFECTURE_AREA_CODES].find((code) => !group.prefectures.includes(to2DigitPrefCode(code))) ?? '';
    expect(isMunicipalityPrefectureRankingPage(key, to5DigitPrefCode(group.prefectures[0]))).toBe(false);
    expect(isMunicipalityPrefectureRankingPage(key, present)).toBe(true);
    expect(isMunicipalityPrefectureRankingPage('not-a-metric', '23000')).toBe(false);
  });

  it('1 つの指標は missingPrefectures の 1 か所にだけ載る (後の組が前の組を上書きしない)', () => {
    const keys = ledger.missingPrefectures.flatMap((group) => group.keys);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
