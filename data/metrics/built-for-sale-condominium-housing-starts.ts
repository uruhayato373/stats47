import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const builtForSaleCondominiumHousingStarts: MetricConfig = {
  "key": "built-for-sale-condominium-housing-starts",
  "title": "分譲マンションなどの着工戸数",
  "description": "着工した分譲住宅のうち、共同住宅の戸数。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。新設住宅の戸数。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119735",
    "cdTab": "19",
    "cdCat01": "14",
    "cdCat02": "11",
    "cdCat03": "15",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119735"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003114504",
    "cdCat01": "14",
    "cdCat02": "11",
    "cdCat03": "15",
    "cdTab": "19",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114504"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 1988,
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
        "unit": "戸/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
