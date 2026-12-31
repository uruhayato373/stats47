import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const multiUseBuildingFloorAreaStarts: MetricConfig = {
  "key": "multi-use-building-floor-area-starts",
  "title": "複合用途の建物の着工床面積",
  "description": "住宅や店舗、事務所など2つ以上の用途をもつ建物の、着工した床面積の合計。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114494",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat02": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114494"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
