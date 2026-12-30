import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cemeteryCount: MetricConfig = {
  "key": "cemetery-count",
  "title": "墓地の数",
  "description": "墓地の区域の数。公営、宗教法人、個人などすべての経営主体を含む。",
  "note": "区画の数ではなく、墓地の区域の数。",
  "unit": "か所",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066832",
    "cdTab": "0920",
    "cdCat01": "100",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066832"
  },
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
        "unit": "か所/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "か所/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
