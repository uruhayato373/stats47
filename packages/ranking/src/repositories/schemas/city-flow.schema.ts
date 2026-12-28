import { z } from 'zod';

import type { CityFlowSnapshot } from '../../types/city-flow';

const DirectionSchema = z.object({
  total: z.number().int().nonnegative(),
  partners: z.array(
    z.object({
      areaCode: z.string().regex(/^\d{5}$/),
      areaName: z.string().min(1),
      prefectureCode: z.string().regex(/^\d{5}$/),
      value: z.number().int().positive(),
    })
  ),
});
const SectionSchema = z.object({ yearCode: z.string().regex(/^\d{4}$/), inflow: DirectionSchema, outflow: DirectionSchema }).nullable();

/** 知らない欄は落として読む (欄を足した版を前のアプリが読む時間がある)。 */
export const CityFlowSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  areaCode: z.string().regex(/^\d{5}$/),
  commute: SectionSchema,
  migration: SectionSchema,
});

export function parseCityFlowSnapshot(value: unknown): CityFlowSnapshot {
  return CityFlowSnapshotSchema.parse(value);
}
