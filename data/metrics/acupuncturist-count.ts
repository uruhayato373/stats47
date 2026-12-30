import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const acupuncturistCount: MetricConfig = {
  "key": "acupuncturist-count",
  "title": "はり師の数",
  "description": "就業しているはり師の人数。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068970",
    "cdTab": "0120",
    "cdCat01": "100",
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068970"
  },
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
