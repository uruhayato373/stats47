import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commuteTime60minPlusFemaleWorkerShare: MetricConfig = {
  "key": "commute-time-60min-plus-female-worker-share",
  "title": "通勤に1時間以上かける女性就業者の割合",
  "description": "自宅の外に通勤する15歳以上の女性就業者のうち、通勤時間が1時間以上の人の割合。",
  "note": "自宅の外に通う15歳以上の人が対象で、自宅で働く人は含まない。分母には通勤時間が分からない人を含む。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000031751",
    "cdCat02": "002",
    "cdCat03": "001",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "008",
        "009",
        "010",
        "011",
        "012"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000031751"
  },
  "denominator": "none",
  "surveyId": "census",
  "seriesEnd": {
    "lastYear": 1990,
    "reason": "国勢調査で通勤・通学時間を調べた県別の表は、e-Stat のデータベースに1990年より後のものが無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1990,
    "to": 1990
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
