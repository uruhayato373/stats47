import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const structuralMetalProductManufacturingEstablishmentCount: MetricConfig = {
  "key": "structural-metal-product-manufacturing-establishment-count",
  "title": "建設用・建築用金属製品製造業の事業所数",
  "description": "産業小分類が「建設用・建築用金属製品製造業（製缶板金業を含む）」の民営事業所の数。",
  "note": "雇用者のいない個人経営の事業所は含まないため、一人や家族だけで営む事業所は数に入らない。",
  "unit": "事業所",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040101",
    "cdCat01": "244",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040101"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": ["prefecture", "city"],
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
