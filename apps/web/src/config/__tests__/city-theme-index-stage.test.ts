import { describe, expect, it } from 'vitest';

import { PUBLISHABLE_CITIES } from '@/features/area-profile/constants/publishable-cities';

import { CITY_THEME_INDEX_CITY_CODES, isCityThemeIndexable } from '../city-theme-index-stage';

import { generateMetadata } from '@/app/areas/[areaCode]/cities/[cityCode]/[themeSlug]/page';

const robotsOf = async (areaCode: string, cityCode: string, themeSlug: string) =>
  (await generateMetadata({ params: Promise.resolve({ areaCode, cityCode, themeSlug }) })).robots;

describe('市区町村×テーマを検索に出す範囲', () => {
  it('第 1 段の市はすべて公開対象の市区町村で、行政区や廃止コードが混ざらない', () => {
    const publishable = new Set(PUBLISHABLE_CITIES.map((city) => city.code));
    expect([...CITY_THEME_INDEX_CITY_CODES].filter((code) => !publishable.has(code))).toEqual([]);
  });

  it('範囲内の市は index、範囲外の市と指標の少ないテーマは noindex のまま', async () => {
    expect(await robotsOf('14000', '14100', 'population-dynamics')).toBe('index, follow');
    // 夕張市 (30 万人未満)
    expect(await robotsOf('01000', '01209', 'population-dynamics')).toBe('noindex, follow');
    // 林業は市区町村の指標が 2 つしか無い
    expect(await robotsOf('14000', '14100', 'forestry-timber')).toBe('noindex, follow');
  });

  it('市区町村の指標が無いテーマは出さない', () => {
    expect(isCityThemeIndexable('14100', 'ports')).toBe(false);
  });
});
