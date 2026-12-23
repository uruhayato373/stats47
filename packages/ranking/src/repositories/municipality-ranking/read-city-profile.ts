import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { cityProfileKeyPath } from '../../types/city-profile';
import { parseCityProfileSnapshot } from '../schemas/city-profile.schema';

import type { CityProfileSnapshot } from '../../types/city-profile';

/** まだ生成していない市区町村は null (ページは節を出さない)。 */
export async function readCityProfile(prefectureCode: string, cityCode: string): Promise<CityProfileSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityProfileKeyPath(prefectureCode, cityCode));
  return value ? parseCityProfileSnapshot(value) : null;
}
