import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landOwnerHouseholdOtherPrefectureLandRatio: MetricConfig = {
  "key": "land-owner-household-other-prefecture-land-ratio",
  "title": "土地を持つ世帯のうち県外に土地がある割合",
  "description": "住宅・土地統計調査の現住居の敷地以外に土地を持つ主世帯のうち、ほかの都道府県に土地を持つ世帯の割合。",
  "note": "標本調査の推計値。宅地のほか農地と山林も含む。世帯が住んでいる県で集計する。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004027224",
    "cdTab": "67-2023",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004027224"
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
