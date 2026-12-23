import { z } from 'zod';

import type { CityIndustryLeadersSnapshot, CityProfileSnapshot } from '../../types/city-profile';

const PointSchema = z.object({ year: z.number().int(), value: z.number().finite().nonnegative() });

/** 知らない欄は落として読む (反映はアプリの入れ替えより先なので、欄を足した版を前のアプリが読む時間がある)。 */
export const CityProfileSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  areaCode: z.string().regex(/^\d{5}$/),
  industry: z
    .object({
      yearCode: z.string().regex(/^\d{4}$/),
      totalEmployees: z.number().int().positive(),
      industries: z
        .array(
          z.object({
            industryCode: z.string().min(1),
            name: z.string().min(1),
            rankingKey: z.string().min(1),
            employees: z.number().int().nonnegative(),
            sharePercent: z.number().min(0).max(100),
            nationalSharePercent: z.number().min(0).max(100),
          })
        )
        .min(1),
    })
    .nullable(),
  population: z
    .object({ actual: z.array(PointSchema).min(1), projected: z.array(PointSchema).min(1), projectionYearCode: z.string().regex(/^\d{4}$/) })
    .nullable(),
});

export function parseCityProfileSnapshot(value: unknown): CityProfileSnapshot {
  return CityProfileSnapshotSchema.parse(value);
}

export const CityIndustryLeadersSnapshotSchema = z.object({
  schemaVersion: z.literal(1),
  yearCode: z.string().regex(/^\d{4}$/),
  minTotalEmployees: z.number().int().positive(),
  cityCount: z.number().int().positive(),
  industries: z
    .array(
      z.object({
        industryCode: z.string().min(1),
        name: z.string().min(1),
        rankingKey: z.string().min(1),
        nationalSharePercent: z.number().min(0).max(100),
        leaders: z
          .array(
            z.object({
              areaCode: z.string().regex(/^\d{5}$/),
              areaName: z.string().min(1),
              prefectureCode: z.string().regex(/^\d{5}$/),
              sharePercent: z.number().min(0).max(100),
            })
          )
          .min(1),
      })
    )
    .min(1),
});

export function parseCityIndustryLeadersSnapshot(value: unknown): CityIndustryLeadersSnapshot {
  return CityIndustryLeadersSnapshotSchema.parse(value);
}
