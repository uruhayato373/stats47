import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { cityAccessKeyPath } from '../../types/city-access';
import { parseCityAccessSnapshot } from '../schemas/city-access.schema';

import type { CityAccessSnapshot } from '../../types/city-access';

/** まだ取り込んでいない市区町村は null (ページは節を出さない)。 */
export async function readCityAccess(cityCode: string): Promise<CityAccessSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityAccessKeyPath(cityCode));
  return value ? parseCityAccessSnapshot(value) : null;
}
