import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobileNetworkOutsideConnectionUserRate: MetricConfig = {
  "key": "mobile-network-outside-connection-user-rate",
  "title": "外で携帯電話回線を使ってネットにつなぐ人の割合",
  "description": "通信利用動向調査で、家庭の外からインターネットを使う通信手段に携帯電話回線を挙げた人の割合。複数回答。",
  "note": "標本調査。2011年の県ごとの回答は346〜770人で、差の小さい順位は入れ替わりうる。分母は家庭の外でインターネットを利用する人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162812",
    "cdTab": "00100",
    "cdCat01": "101",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162812"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2011年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2011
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
