import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dailyVideoContentUserRate: MetricConfig = {
  "key": "daily-video-content-user-rate",
  "title": "ネットの動画や音声を毎日楽しむ人の割合",
  "description": "通信利用動向調査で、映像・音声コンテンツの利用者のうち毎日少なくとも1回利用する人の割合。",
  "note": "標本調査。2015年の県ごとの回答は129〜480人で、差の小さい順位は入れ替わりうる。分母はインターネットで映像・音声コンテンツを利用する人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168784",
    "cdTab": "00100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168784"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2015年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2015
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
