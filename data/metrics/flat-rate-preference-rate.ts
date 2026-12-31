import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const flatRatePreferenceRate: MetricConfig = {
  "key": "flat-rate-preference-rate",
  "title": "定額制中心の料金体系を望む人の割合",
  "description": "通信利用動向調査で、携帯端末の料金体系は定額制中心が良いと答えた人の割合。",
  "note": "標本調査。2011年の県ごとの回答は431〜959人で、差の小さい順位は入れ替わりうる。分母は携帯電話、スマートフォン、タブレット型端末の契約者。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003163086",
    "cdTab": "00100",
    "cdCat09": "100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003163086"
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
