import { relabelYearNames } from '@stats47/data-configs/year-names';

import type {
  MunicipalityRankingItemSnapshot,
  MunicipalityRankingValuesSnapshot,
} from '../types/municipality-snapshot';

type YearFormat = Parameters<typeof relabelYearNames>[1];

/**
 * 配信 snapshot (R2 の item.json / values.json) の年名を、指標の定義の yearFormat に合わせる (純粋関数)。
 *
 * 市区町村の配信値は取り込み時の yearName を写すので、暦年の指標でも古い取り込みの「2023年度」が残る。
 * 都道府県のランキングは yearFormat から年名を作るため「2023年」と出ており、市区町村だけ題が
 * 「【2023年度】」になっていた (MUNI-MANUFACTURING-VALUE-CHECK-01)。暦年の指標の「YYYY年度」だけを
 * 「YYYY年」に直し、「2024年度末（…）」のような時点の説明つきの年名と年度の指標は変えない。
 */
export function applyMunicipalityYearFormat<
  I extends Pick<MunicipalityRankingItemSnapshot, 'latestYear'>,
  V extends Pick<MunicipalityRankingValuesSnapshot, 'yearCode' | 'yearName'>,
>(
  snapshots: { item: I | null; values: V | null },
  yearFormat: YearFormat
): { item: I | null; values: V | null } {
  const relabelOne = <T extends { yearCode: string; yearName: string }>(row: T): T =>
    relabelYearNames([row], yearFormat).rows[0];
  const { item, values } = snapshots;
  return {
    item: item ? { ...item, latestYear: relabelOne(item.latestYear) } : item,
    values: values ? relabelOne(values) : values,
  };
}
