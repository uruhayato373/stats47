import 'server-only';

import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

import { cityFinanceTrendKeyPath } from '../../types/city-finance-trend';
import { parseCityFinanceTrendSnapshot } from '../schemas/municipality-ranking.schemas';

import type { CityFinanceTrendSnapshot } from '../../types/city-finance-trend';

/**
 * 県の市区町村の財政の推移。まだ配信されていない県・取得に失敗したときは null (ページは図を出さずに値だけを出す)。
 * 取得できたのに形が違うときは、図の値がずれたまま出ないよう例外にする。
 */
export async function readCityFinanceTrend(prefectureCode: string): Promise<CityFinanceTrendSnapshot | null> {
  const value = await fetchFromR2AsJson<unknown>(cityFinanceTrendKeyPath(prefectureCode)).catch(() => null);
  return value ? parseCityFinanceTrendSnapshot(value) : null;
}
