import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationAged85PlusRatio: MetricConfig = {
  "key": "population-aged-85-plus-ratio",
  "title": "人口に占める85歳以上の割合",
  "description": "総人口のうち85歳以上の人が占める割合。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "A1420"
      ],
      "denominatorCodes": [
        "A1101"
      ]
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000010101"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
