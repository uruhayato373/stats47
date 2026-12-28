import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { cityProducersKeyPath } from '../../types/city-producers';
import { parseCityProducersSnapshot } from '../schemas/city-producers.schema';

import type { CityProducersSnapshot } from '../../types/city-producers';

/** まだ取り込んでいない市区町村は null (ページは節を出さない)。 */
export async function readCityProducers(cityCode: string): Promise<CityProducersSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityProducersKeyPath(cityCode));
  return value ? parseCityProducersSnapshot(value) : null;
}
