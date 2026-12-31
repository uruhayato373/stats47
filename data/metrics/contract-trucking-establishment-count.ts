import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const contractTruckingEstablishmentCount: MetricConfig = {
  "key": "contract-trucking-establishment-count",
  "title": "決まった荷主の荷物だけを運ぶトラック運送業の事業所数",
  "description": "産業小分類が「特定貨物自動車運送業」の民営事業所の数。",
  "note": "雇用者のいない個人経営の事業所は含まないため、一人や家族だけで営む事業所は数に入らない。",
  "unit": "事業所",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040101",
    "cdCat01": "442",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040101"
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
