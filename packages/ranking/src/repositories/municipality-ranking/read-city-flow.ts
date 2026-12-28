import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { cityFlowKeyPath } from '../../types/city-flow';
import { parseCityFlowSnapshot } from '../schemas/city-flow.schema';

import type { CityFlowSnapshot } from '../../types/city-flow';

/** まだ取り込んでいない市区町村は null (ページは節を出さない)。 */
export async function readCityFlow(cityCode: string): Promise<CityFlowSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityFlowKeyPath(cityCode));
  return value ? parseCityFlowSnapshot(value) : null;
}
