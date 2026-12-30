import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestLandArea: MetricConfig = {
  "key": "national-forest-land-area",
  "title": "国有林野の面積",
  "description": "国が所有して管理する国有林野の面積です。森林のほか、原野と森林附属地を含む総数です。",
  "note": "2024年4月1日時点の値です。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049030",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "国有林野事業統計書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049030"
  },
  "denominator": "none",
  "surveyId": "national-forest-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
          "kind": "area",
          "per": 100
        },
        "unit": "ha/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
