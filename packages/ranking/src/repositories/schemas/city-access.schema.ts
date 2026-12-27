import { z } from 'zod';

import { CITY_ACCESS_FACILITIES, CITY_ACCESS_ZONES, type CityAccessSnapshot } from '../../types/city-access';

const km = z.number().nonnegative();
const pct = z.number().min(0).max(100);

/** 知らない欄は落として読む (欄を足した版を前のアプリが読む時間がある)。 */
export const CityAccessSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  areaCode: z.string().regex(/^\d{5}$/),
  distances: z
    .array(
      z.object({
        facility: z.enum(CITY_ACCESS_FACILITIES),
        meanKm: km,
        nationalMeanKm: km,
        nearest: z.object({ name: z.string().min(1), sharePct: pct }).nullable(),
      })
    )
    .min(1),
  zones: z.array(z.object({ zone: z.enum(CITY_ACCESS_ZONES), pct, nationalPct: pct })),
});

export function parseCityAccessSnapshot(value: unknown): CityAccessSnapshot {
  return CityAccessSnapshotSchema.parse(value);
}
