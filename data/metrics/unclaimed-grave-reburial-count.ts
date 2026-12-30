import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const unclaimedGraveReburialCount: MetricConfig = {
  "key": "unclaimed-grave-reburial-count",
  "title": "無縁墓の改葬件数",
  "description": "改葬のうち、無縁墳墓などの改葬の数。",
  "note": "値のない県は、無縁墳墓などの改葬の件数が無い県。1 年度の件数で、県による差が大きい。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066833",
    "cdTab": "1000",
    "cdCat01": "100",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066833"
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
