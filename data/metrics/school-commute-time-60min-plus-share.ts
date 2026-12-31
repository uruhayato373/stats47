import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolCommuteTime60minPlusShare: MetricConfig = {
  "key": "school-commute-time-60min-plus-share",
  "title": "通学に1時間以上かける通学者の割合",
  "description": "15歳以上の通学者のうち、通学時間が1時間以上の人の割合。",
  "note": "15歳以上の高校生・大学生などが対象。分母には通学時間が分からない人を含む。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000031751",
    "cdCat02": "000",
    "cdCat03": "005",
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
  "entities": ["prefecture", "city"],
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
