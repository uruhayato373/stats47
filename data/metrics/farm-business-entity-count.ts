import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmBusinessEntityCount: MetricConfig = {
  "key": "farm-business-entity-count",
  "title": "農業経営体の数",
  "subtitle": "2020年",
  "description": "農産物の生産や農作業の受託を、決められた規模以上で行う個人や法人の数。",
  "note": "農林水産省「農林業センサス」の2020年の値。自家用だけを作る小さな農家は含まない。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926004",
    "cdCat02": "001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926004"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "agriculture-forestry-census",
  "isActive": true,
};
