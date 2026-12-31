import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const communityHallWithin500mHouseholdRatio: MetricConfig = {
  "key": "community-hall-within-500m-household-ratio",
  "title": "公民館や集会所まで500m未満の世帯の割合",
  "description": "主世帯のうち、住宅から最寄りの公民館・集会所までの距離が500m未満の世帯の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025596",
    "cdCat01": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1",
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025596"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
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
