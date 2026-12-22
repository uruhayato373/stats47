import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employedPersonsWithinPrefecture: MetricConfig = {
  "isActive": true,
  "key": "employed-persons-within-prefecture",
  "title": "県内就業者数",
  "subtitle": "総数",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F2704",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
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
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      },
      {
        "type": "series",
        "metric": "employed-persons-within-prefecture-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "employed-persons-within-prefecture-female",
        "label": "女性",
      },
    ]
  }
};
