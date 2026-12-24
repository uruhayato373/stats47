import { fetchPrefectures } from '@stats47/area';
import {
  KNOWN_MUNICIPALITY_RANKING_KEYS,
  isMunicipalityPrefectureRankingKey,
  isMunicipalityPrefectureRankingPage,
} from '@stats47/data-configs/geo-scope';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MunicipalityPrefectureLinks } from '../../components/MunicipalityPrefectureLinks';

describe('MunicipalityPrefectureLinks', () => {
  it('県内ランキングを公開していない県 (410) へはリンクしない', () => {
    // Arrange: 一部の県だけで公開している指標を台帳から選ぶ
    const published = (key: string) =>
      fetchPrefectures().filter(({ prefCode }) => isMunicipalityPrefectureRankingPage(key, prefCode));
    const partialKey = [...KNOWN_MUNICIPALITY_RANKING_KEYS].find(
      (key) => isMunicipalityPrefectureRankingKey(key) && published(key).length < fetchPrefectures().length
    );
    if (!partialKey) throw new Error('一部の県だけで公開している指標が台帳にありません');

    // Act
    const html = renderToStaticMarkup(
      <MunicipalityPrefectureLinks rankingKey={partialKey} title="ほかの都道府県" />
    );

    // Assert
    expect(html.match(/href=/g)).toHaveLength(published(partialKey).length);
  });
});
