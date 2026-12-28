import { UNAVAILABLE_TIMESERIES, type MetricTimeseriesResult } from '@/lib/aggregate-metric-timeseries';

import {
  fetchMetricTimeseriesBatchAction,
  type MetricTimeseriesRequest,
} from '../actions/fetch-metric-timeseries';

import { createActionBatcher } from './action-batcher';

const batched = createActionBatcher<MetricTimeseriesRequest, MetricTimeseriesResult>(
  fetchMetricTimeseriesBatchAction,
  (request) => `${request.rankingKey}\u0000${request.areaCode}`,
  (result) => result.unavailable === true,
);

const RETRY_DELAY_MS = 1000;

/**
 * 指標の時系列を取る (クライアント用)。同じ描画で出た要求は 1 回のサーバーアクションに束ねる。
 * 理由は `action-batcher.ts` を参照。通信か読み取りの失敗は 1 回だけ取り直し、それでも駄目なら
 * 「データ無し」と区別できる結果を返す (reject しない)。
 */
export async function fetchMetricTimeseriesBatched(
  rankingKey: string,
  areaCode: string,
): Promise<MetricTimeseriesResult> {
  const request = { rankingKey, areaCode };
  try {
    return await batched(request);
  } catch {
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    return batched(request).catch(() => UNAVAILABLE_TIMESERIES);
  }
}
