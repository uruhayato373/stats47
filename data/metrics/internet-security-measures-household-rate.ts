import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const internetSecurityMeasuresHouseholdRate: MetricConfig = {
  "key": "internet-security-measures-household-rate",
  "title": "インターネットのセキュリティ対策をしている世帯の割合",
  "description": "通信利用動向調査で、ウイルスや不正アクセスへの何らかの対策を導入している世帯の割合。複数回答。",
  "note": "標本調査。2015年の県ごとの回答は128〜340世帯で、差の小さい順位は入れ替わりうる。分母はインターネットを利用した人がいる世帯。全世帯に占める割合ではない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161394",
    "cdTab": "00100",
    "cdCat01": "110",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161394"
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
    "from": 2010,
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
