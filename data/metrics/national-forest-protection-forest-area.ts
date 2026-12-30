import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestProtectionForestArea: MetricConfig = {
  "key": "national-forest-protection-forest-area",
  "title": "国有林にある保安林の面積",
  "description": "国有林野のうち、水源のかん養や土砂の流出防備などの目的で保安林に指定されている森林の面積です。",
  "note": "2024年4月1日時点の値です。表では、2つ以上の目的を兼ねる「兼種保安林」の面積が別の行に分かれていて、その行は足していません。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049036",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "国有林野事業統計書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049036"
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
