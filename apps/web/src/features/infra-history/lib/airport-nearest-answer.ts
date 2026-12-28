import type { AirportNearest, InfraNetworkDefinition } from '@stats47/gis/infra-history';

/** 答えの文に名前を挙げる空港の数。残りは表で示す */
const ANSWER_AIRPORTS = 2;
/** 文に挙げる最小の割合 (%)。これより少ない人の最寄りは文に書かない */
const ANSWER_MIN_SHARE_PCT = 5;

/** 原典の正式名に、台帳の通称を括弧で添える (例: 百里飛行場（茨城空港）) */
export function airportDisplayName(network: InfraNetworkDefinition, name: string): string {
  const commonName = network.commonNames?.[name];
  return commonName ? `${name}（${commonName}）` : name;
}

/** 「◯◯県 空港」への答え。画面の節と meta description が同じ文を使う */
export function airportNearestAnswer(network: InfraNetworkDefinition, prefName: string, nearest: AirportNearest): string {
  const inPref =
    nearest.airports === 0
      ? `${prefName}に定期便のある空港はありません（${network.years.last}年度時点）。`
      : `${prefName}には定期便のある空港が${nearest.airports}か所あります（${network.years.last}年度時点）。`;
  const names = nearest.nearest
    .filter((item, index) => index === 0 || (index < ANSWER_AIRPORTS && item.sharePct >= ANSWER_MIN_SHARE_PCT))
    .map((item) => `${item.sharePct}%の人にとって${airportDisplayName(network, item.name)}`)
    .join('、');
  return `${inPref}いちばん近い空港は、${names}です。`;
}
