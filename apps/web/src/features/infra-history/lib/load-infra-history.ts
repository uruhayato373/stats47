import 'server-only';

import { cache } from 'react';

import {
  infraHistoryKeys,
  parseAirportNearest,
  parseInfraHistorySummary,
  parseStationOutlook,
  type AirportNearest,
  type InfraHistoryManifest,
  type InfraHistorySummary,
  type InfraNetworkKey,
  type StationOutlook,
  type StationOutlookFile,
} from '@stats47/gis/infra-history';
import { logger } from '@stats47/logger/server';
import { fetchFromR2AsJson } from '@stats47/r2-storage/server';

/**
 * summary.json を読む。読めない・形が合わないときは null (画面は欠損として表示する)。
 * metadata とページ本体が同じリクエストで読むので cache で 1 回にまとめる
 */
export const loadInfraHistorySummary = cache(async (
  network: InfraNetworkKey,
): Promise<InfraHistorySummary | null> => {
  try {
    return parseInfraHistorySummary(
      await fetchFromR2AsJson<unknown>(infraHistoryKeys.summary(network)),
      network,
    );
  } catch (error) {
    logger.error({ error, network }, '交通網の変遷の要約を読めませんでした');
    return null;
  }
});

/** 県ごとの最寄りの空港。空港の県のページだけが読む。読めないときは null (答えの節を出さない) */
export const loadAirportNearest = cache(async (
  network: InfraNetworkKey,
  prefCode: string,
): Promise<AirportNearest | null> => {
  if (network !== 'airport') return null;
  try {
    const file = parseAirportNearest(await fetchFromR2AsJson<unknown>(infraHistoryKeys.nearest(network)));
    return file?.prefectures[prefCode] ?? null;
  } catch (error) {
    logger.error({ error, prefCode }, '最寄りの空港の集計を読めませんでした');
    return null;
  }
});

/** 駅の周りの人口の見通し。鉄道の県のページだけが読む。読めないときは null (答えの節を出さない) */
export async function loadStationOutlook(
  network: InfraNetworkKey,
  prefCode: string,
): Promise<{ readonly outlook: StationOutlook; readonly national: StationOutlookFile['national'] } | null> {
  if (network !== 'railway') return null;
  try {
    const file = parseStationOutlook(await fetchFromR2AsJson<unknown>(infraHistoryKeys.outlook(network)));
    const outlook = file?.prefectures[prefCode];
    return file && outlook ? { outlook, national: file.national } : null;
  } catch (error) {
    logger.error({ error, prefCode }, '駅の周りの人口の見通しを読めませんでした');
    return null;
  }
}

/** manifest のうち画面に出す項目 (県帰属・保存則・年不明の除外) だけを確かめて返す */
export type InfraHistoryEvidence = Pick<
  InfraHistoryManifest,
  'generatedAt' | 'assignment' | 'conservation'
> & { readonly excludedUnknownYear: InfraHistoryManifest['input']['excludedUnknownYear'] };

export async function loadInfraHistoryEvidence(
  network: InfraNetworkKey,
): Promise<InfraHistoryEvidence | null> {
  try {
    const manifest = await fetchFromR2AsJson<InfraHistoryManifest>(
      infraHistoryKeys.manifest(network),
    );
    if (
      manifest?.schemaVersion !== 1 ||
      manifest.network !== network ||
      manifest.conservation?.passed !== true ||
      !Array.isArray(manifest.input?.excludedUnknownYear)
    ) {
      return null;
    }
    return {
      generatedAt: manifest.generatedAt,
      assignment: manifest.assignment,
      conservation: manifest.conservation,
      excludedUnknownYear: manifest.input.excludedUnknownYear,
    };
  } catch (error) {
    logger.error({ error, network }, '交通網の変遷の検算を読めませんでした');
    return null;
  }
}
