import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const unusedVacantHomeOwningHouseholdRatio: MetricConfig = {
  "key": "unused-vacant-home-owning-household-ratio",
  "title": "使い道の決まらない空き家を持つ世帯の割合",
  "description": "住宅・土地統計調査の主世帯のうち、貸家用・売却用・別荘用のどれでもない空き家を所有している世帯の割合。",
  "note": "標本調査の推計値。1つの世帯が複数の用途の住宅を持つ場合は、それぞれに数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021585",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "121"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021585"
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
