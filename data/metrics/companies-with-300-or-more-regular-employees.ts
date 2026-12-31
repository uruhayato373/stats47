import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWith300OrMoreRegularEmployees: MetricConfig = {
  "key": "companies-with-300-or-more-regular-employees",
  "title": "常用雇用者300人以上の会社の数",
  "description": "常用雇用者が300人以上の会社企業の数。",
  "note": "本社の所在地の都道府県で数える。事業所ではなく会社の単位で数える。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004028864",
    "cdTab": "202-2024",
    "cdCat01": "AR",
    "cdCat02": "0",
    "cdCat04": "00",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "08",
        "09",
        "10",
        "11"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004028864"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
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
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
