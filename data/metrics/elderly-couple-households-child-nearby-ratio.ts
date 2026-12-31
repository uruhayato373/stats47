import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyCoupleHouseholdsChildNearbyRatio: MetricConfig = {
  "key": "elderly-couple-households-child-nearby-ratio",
  "title": "高齢夫婦世帯で子が近くに住む割合",
  "description": "住宅・土地統計調査の高齢夫婦世帯 (夫65歳以上・妻60歳以上)のうち、子が同じ建物・敷地内か片道15分未満の場所に住んでいる世帯の割合。",
  "note": "標本調査の推計値。分母は子がいる世帯と子がいない世帯の合計で、子の有無が分からない世帯は除く。不詳の割合が高い県があるので注意が要る。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021845",
    "cdCat01": "R1",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11",
        "12",
        "13"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021845"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
