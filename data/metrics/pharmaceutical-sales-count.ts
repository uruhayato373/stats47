import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pharmaceuticalSalesCount: MetricConfig = {
  "key": "pharmaceutical-sales-count",
  "title": "医薬品販売業数",
  "subtitle": "総数",
  "unit": "所",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010109",
    "cdCat01": "I7101",
    "displayName": "社会・人口統計体系",
  },
  "entities": [
    "prefecture",
  ],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "years": {
    "from": 1975,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "calculation": {
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "所/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "所/100km²",
        "decimalPlaces": 2,
      },
      {
        "type": "series",
        "metric": "pharmaceutical-sales-count-per-100km2",
      },
    ],
    "isCalculated": false,
  },
  "groupKey": "pharmaceutical-sales-count",
  "isActive": true,
};
