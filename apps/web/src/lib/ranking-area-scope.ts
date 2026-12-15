import "server-only";

import { getMetricConfig, isCapitalCityValueMetric, METRICS_REGISTRY } from "@stats47/data-configs";
import { CAPITAL_CITY_SCOPE, PREFECTURE_SCOPE, withCapitalCityNames, type RankingAreaScope } from "@stats47/ranking";

/**
 * 指標の値が県のものか、県庁所在市のものか (家計調査)。題は前から市の名前で書いていたのに、表・地図・FAQ・Dataset は
 * 県名のままだったので、ページが読む値の名前をここで 1 回だけ替え、以降の部品は受け取った名前をそのまま書く。
 */
export function rankingAreaScope(rankingKey: string): RankingAreaScope {
  const config = getMetricConfig(rankingKey);
  return config && isCapitalCityValueMetric(config, METRICS_REGISTRY) ? CAPITAL_CITY_SCOPE : PREFECTURE_SCOPE;
}

export function withScopedAreaNames<T extends { areaCode: string; areaName: string }>(
  rows: readonly T[],
  scope: RankingAreaScope,
): T[] {
  return scope === CAPITAL_CITY_SCOPE ? withCapitalCityNames(rows) : [...rows];
}
