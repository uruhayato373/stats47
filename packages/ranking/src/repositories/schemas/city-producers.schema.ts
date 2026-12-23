import { z } from 'zod';

import type { CityProducersSnapshot } from '../../types/city-producers';

const RowSchema = z
  .object({
    yearCode: z.string().regex(/^\d{4}$/),
    total: z.number().int().positive(),
    individual: z.number().int().nonnegative(),
    prefectureTotal: z.number().int().positive(),
    prefectureRank: z.number().int().positive(),
    prefectureCityCount: z.number().int().positive(),
  })
  .nullable();

/** 知らない欄は落として読む (欄を足した版を前のアプリが読む時間がある)。 */
export const CityProducersSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  areaCode: z.string().regex(/^\d{5}$/),
  farming: RowSchema,
  fishing: RowSchema,
});

export function parseCityProducersSnapshot(value: unknown): CityProducersSnapshot {
  return CityProducersSnapshotSchema.parse(value);
}
