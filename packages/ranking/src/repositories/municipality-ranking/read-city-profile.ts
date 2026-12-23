import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { CITY_INDUSTRY_LEADERS_KEY_PATH, cityProfileKeyPath } from '../../types/city-profile';
import { parseCityIndustryLeadersSnapshot, parseCityProfileSnapshot } from '../schemas/city-profile.schema';

import type { CityIndustryLeadersSnapshot, CityProfileSnapshot } from '../../types/city-profile';

/** まだ生成していない市区町村は null (ページは節を出さない)。 */
export async function readCityProfile(prefectureCode: string, cityCode: string): Promise<CityProfileSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityProfileKeyPath(prefectureCode, cityCode));
  return value ? parseCityProfileSnapshot(value) : null;
}

export async function readCityIndustryLeaders(): Promise<CityIndustryLeadersSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(CITY_INDUSTRY_LEADERS_KEY_PATH);
  return value ? parseCityIndustryLeadersSnapshot(value) : null;
}
