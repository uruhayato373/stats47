import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hillyMountainousRuralSettlementShare: MetricConfig = {
  "key": "hilly-mountainous-rural-settlement-share",
  "title": "中山間地域にある農業集落の割合",
  "description": "平野の外側から山あいにかけての中山間地域 (中間農業地域と山間農業地域) にある農業集落の割合。",
  "note": "農業地域類型は耕地や林野の割合などで市区町村内の地域を分けた区分。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931584",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "004",
        "005"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931584"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
