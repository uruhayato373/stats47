import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tvServiceHowtoUnknownHouseholdRate: MetricConfig = {
  "key": "tv-service-howto-unknown-household-rate",
  "title": "テレビのネットサービスの使い方が分からず使わない世帯の割合",
  "description": "通信利用動向調査で、デジタル放送受信機器を使ったサービスを利用しない理由に「サービスの利用方法が分からないから」を挙げた世帯の割合。",
  "note": "標本調査。2012年の県ごとの回答は210〜453世帯で、差の小さい順位は入れ替わりうる。分母はデジタル放送受信機器を使ったサービスを利用していない世帯。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161654",
    "cdTab": "00100",
    "cdCat01": "120",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161654"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2012年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
