import { describe, expect, it } from 'vitest';

import { THEME_CATALOGS } from '../../theme-catalog';
import { JAPAN_CATALOGS } from '../japan-catalog';
import { KNOWN_MUNICIPALITY_RANKING_KEYS, KNOWN_MUNICIPALITY_THEME_SLUGS } from '../municipality-catalog';
import { MUNICIPALITY_SURVEY_EXPANSION } from '../municipality-survey-expansion';
import {
  MUNICIPALITY_THEME_FOR_PREFECTURE_THEME,
  MUNICIPALITY_THEME_PAGE_SLUGS,
  municipalityMetricGroupsForPrefectureTheme,
  municipalityMetricKeysForPrefectureTheme,
  forMunicipalityTheme,
  PREFECTURE_THEME_FOR_MUNICIPALITY_THEME,
  scopeHrefsForJapanTheme,
  scopeHrefsForMunicipalityRanking,
  scopeHrefsForMunicipalityTheme,
  scopeHrefsForPrefectureTheme,
} from '../scope-theme-links';

/** カタログを持たない都道府県テーマのページ (`app/themes/local-finance` ほか)。 */
const BESPOKE_PREFECTURE_THEMES = new Set(['local-finance', 'climate']);
const isPrefectureTheme = (key: string) => key in THEME_CATALOGS || BESPOKE_PREFECTURE_THEMES.has(key);

describe('主語を切り替えたときの同じ主題への対応表', () => {
  it('都道府県→市区町村: 両端とも公開中のテーマ', () => {
    for (const [prefectureTheme, municipalityTheme] of Object.entries(MUNICIPALITY_THEME_FOR_PREFECTURE_THEME)) {
      expect(isPrefectureTheme(prefectureTheme), prefectureTheme).toBe(true);
      expect(KNOWN_MUNICIPALITY_THEME_SLUGS.has(municipalityTheme), municipalityTheme).toBe(true);
    }
  });

  it('市区町村→都道府県: 公開中の市区町村テーマを全件、公開中の都道府県テーマへ対応させる', () => {
    expect(new Set(Object.keys(PREFECTURE_THEME_FOR_MUNICIPALITY_THEME))).toEqual(new Set(KNOWN_MUNICIPALITY_THEME_SLUGS));
    for (const prefectureTheme of Object.values(PREFECTURE_THEME_FOR_MUNICIPALITY_THEME)) {
      expect(isPrefectureTheme(prefectureTheme), prefectureTheme).toBe(true);
    }
  });

  it('指標のまとまりは、全部のテーマで指標を 1 回ずつ過不足なく並べる', () => {
    for (const themeKey of MUNICIPALITY_THEME_PAGE_SLUGS) {
      const keys = municipalityMetricGroupsForPrefectureTheme(themeKey).flatMap((group) => group.metricKeys);
      expect(keys.length, themeKey).toBe(new Set(keys).size);
      expect(new Set(keys), themeKey).toEqual(new Set(municipalityMetricKeysForPrefectureTheme(themeKey)));
    }
    // 100 を超える指標を見出し無しで並べない (2026-12-17 新宿区の人口動態は 136 指標が 1 列に続いていた)
    expect(municipalityMetricGroupsForPrefectureTheme('population-dynamics').map((group) => group.title)).toContain('世帯構成');
  });

  it('リンク先は対応のある主語だけを返し、日本のテーマは存在するときだけ', () => {
    // 全国の市区町村を比べるページの slug は都道府県のテーマ名 (2026-10-31 IA-REGION-THEME-01)
    expect(scopeHrefsForPrefectureTheme('living-housing')).toMatchObject({ municipalities: '/municipalities/themes/living-housing' });
    expect(scopeHrefsForPrefectureTheme('climate').municipalities).toBeUndefined();
    expect(scopeHrefsForMunicipalityTheme('municipal-revenue').prefectures).toBe('/themes/local-finance');
    expect(scopeHrefsForJapanTheme('education-culture')).toEqual({
      prefectures: '/themes/education-culture',
      municipalities: '/municipalities/themes/education-culture',
    });
    expect(scopeHrefsForJapanTheme('household-appliances')).toEqual({});
    expect(scopeHrefsForJapanTheme('household-food-spending')).toMatchObject({
      prefectures: '/themes/household-food-spending',
    });
    for (const slug of KNOWN_MUNICIPALITY_THEME_SLUGS) {
      const japan = scopeHrefsForMunicipalityTheme(slug).japan;
      if (japan) expect(JAPAN_CATALOGS[japan.replace('/japan/', '')]).toBeDefined();
    }
  });

  it('市区町村ランキング: 同じ key の都道府県ランキングがあればそこへ、無ければテーマの対応先へ', () => {
    expect(scopeHrefsForMunicipalityRanking('rooms-per-dwelling', () => true).prefectures).toBe('/ranking/rooms-per-dwelling');
    expect(scopeHrefsForMunicipalityRanking('vacant-houses-city', () => false).prefectures).toBe('/themes/living-housing');
  });
});

describe('全国・県内・市別に共通の市区町村テーマ', () => {
  it('公開指標を落とさず、同じ集合のページを作らない', () => {
    const lists = MUNICIPALITY_THEME_PAGE_SLUGS.map(municipalityMetricKeysForPrefectureTheme);
    for (const keys of lists) {
      expect(keys.length).toBeGreaterThan(0);
      expect(new Set(keys).size).toBe(keys.length);
    }
    const inThemes = new Set(lists.flat());
    expect([...inThemes].filter(key => !KNOWN_MUNICIPALITY_RANKING_KEYS.has(key))).toEqual([]);
    // 調査から足した指標は 1 テーマ 60 件の上限に収まらないので、県のランキングの地域の切り替え・調査ページ・検索から届ける
    // (data/municipalities/catalog/survey-expansion.json の Schema に書いた決まり)。ほかの公開指標はテーマに必ず載る
    const fromSurveys = new Set(Object.values(MUNICIPALITY_SURVEY_EXPANSION.batches).flatMap(({ metricKeys }) => metricKeys));
    expect([...KNOWN_MUNICIPALITY_RANKING_KEYS].filter(key => !inThemes.has(key) && !fromSurveys.has(key))).toEqual([]);
    expect(new Set(lists.map(keys => [...keys].sort().join(','))).size).toBe(lists.length);
  });

  it.each([
    ['childcare-services', 'nursery-facility-count', 'geriatric-health-facility-count'],
    ['long-term-care', 'geriatric-health-facility-count', 'nursery-enrolled-children'],
    ['disability-support', 'disability-support-facility-count', 'paid-nursing-home-count'],
    ['safety', 'crime-rate-per-1k', 'waste-recycling-rate'],
    ['waste-recycling', 'waste-per-capita-per-day', 'criminal-recognition-count'],
    ['forestry-timber', 'forest-area', 'agricultural-output'],
    ['single-parent-households', 'single-mother-households', 'households'],
    ['regional-transport', 'commute-by-car', 'workers-in-own-municipality'],
    ['labor-mobility', 'commuters-to-other-municipalities', 'commute-by-car'],
  ])('%s の先頭・除外・逆引きが同じ主題', (slug, first, unrelated) => {
    const keys = municipalityMetricKeysForPrefectureTheme(slug);
    expect(keys[0]).toBe(first);
    expect(keys).not.toContain(unrelated);
    expect(scopeHrefsForMunicipalityRanking(first, () => false).prefectures).toBe('/themes/' + slug);
  });

  it('市区町村の人数を年収と表示しない', () => {
    const theme = { themeKey: 'occupation-salary', title: '職業別年収', description: '年収' };
    expect(forMunicipalityTheme(theme).title).toBe('職業別の就業者数');
    expect(theme.title).toBe('職業別年収');
  });
});
