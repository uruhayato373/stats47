import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tvDataBroadcastingUseHouseholdRate: MetricConfig = {
  "key": "tv-data-broadcasting-use-household-rate",
  "title": "テレビのデータ放送を利用する世帯の割合",
  "description": "通信利用動向調査で、デジタルテレビのデータ放送機能を利用している世帯の割合。",
  "note": "標本調査。2015年の県ごとの回答は170〜418世帯で、差の小さい順位は入れ替わりうる。分母はデジタルテレビ放送の受信機器を持つ世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161506",
    "cdTab": "00100",
    "cdCat09": "110",
    "cdCat01": "110",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161506"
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
    "from": 2012,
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
