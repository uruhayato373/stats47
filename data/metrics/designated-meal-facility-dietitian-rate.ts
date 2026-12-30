import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedMealFacilityDietitianRate: MetricConfig = {
  "key": "designated-meal-facility-dietitian-rate",
  "title": "管理栄養士がいる特定給食施設の割合",
  "description": "特定給食施設のうち、管理栄養士がいる施設の割合。栄養士もいる施設を含む。",
  "note": "特定給食施設は、継続して 1 回 100 食以上または 1 日 250 食以上の食事を出す施設。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066817",
    "cdTab": "0790",
    "cdCat01": "110",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "110",
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066817"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
  "isActive": true,
};
