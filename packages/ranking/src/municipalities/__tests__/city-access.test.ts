import { describe, expect, it } from 'vitest';

import { parseCityAccessSnapshot } from '../../repositories/schemas/city-access.schema';
import { CITY_ACCESS_FACILITIES, type CityAccessFacility } from '../../types/city-access';
import { buildCityAccess, cityAccessLead, MAX_MEAN_KM, type CityAccessSource } from '../build-city-access';

const city = (code: string, meanKm: string, extra: Record<string, string> = {}) => ({ code, municipality: '1', excluded: '', meanKm, ...extra });
const distances = (override: Partial<Record<CityAccessFacility, CityAccessSource>> = {}) =>
  ({ ...Object.fromEntries(CITY_ACCESS_FACILITIES.map((f) => [f, { cities: [city('20202', '1.8')], national: 2.6 }])), ...override }) as Record<CityAccessFacility, CityAccessSource>;
const zone = (rows: Record<string, string>[]) => ({ cities: rows, national: 38.6, column: 'pct' });
const zones = { flood: zone([city('20202', '', { pct: '58.1' })]), embankment: zone([]) };

describe('buildCityAccess', () => {
  it('6 つの施設と、行のある区域だけを市区町村ごとに束ねる', () => {
    const snapshot = parseCityAccessSnapshot(buildCityAccess(distances(), zones).get('20202'));
    expect(snapshot.distances.map((d) => d.facility)).toEqual([...CITY_ACCESS_FACILITIES]);
    expect(snapshot.zones).toEqual([{ zone: 'flood', pct: 58.1, nationalPct: 38.6 }]);
  });

  it('行政区・除外した市区町村・海を越える遠い施設の行は出さない', () => {
    const out = buildCityAccess(
      distances({
        station: { cities: [city('20202', '1.8'), city('01101', '1', { municipality: '0' }), city('13401', '2', { excluded: '区画が少ない' })], national: 2.6 },
        shinkansen: { cities: [city('20202', String(MAX_MEAN_KM + 1))], national: 35.9, nearest: [{ code: '20202', facility: '上田', sharePct: '100' }] },
      }),
      zones
    );
    expect([...out.keys()]).toEqual(['20202']);
    expect(out.get('20202')!.distances.some((d) => d.facility === 'shinkansen')).toBe(false);
  });

  it('最寄りの名前が欠けるか、数でない値があれば止める', () => {
    expect(() => buildCityAccess(distances({ airport: { cities: [city('20202', '7.7')], national: 27.2, nearest: [] } }), zones)).toThrow('no nearest name');
    expect(() => buildCityAccess(distances({ station: { cities: [city('20202', '')], national: 2.6 } }), zones)).toThrow('not a number');
  });

  it('頭の文は、値のある施設だけを書く', () => {
    const [station] = buildCityAccess(distances(), zones).get('20202')!.distances;
    expect(cityAccessLead([station!], '松本市')).toBe('松本市に住む人から、いちばん近い所までの直線距離の平均は、鉄道の駅まで1.8km（全国2.6km）です。');
    expect(cityAccessLead([], '松本市')).toBe('');
  });
});
