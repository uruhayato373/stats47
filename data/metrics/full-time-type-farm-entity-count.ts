import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fullTimeTypeFarmEntityCount: MetricConfig = {
  "key": "full-time-type-farm-entity-count",
  "title": "主業の個人農業経営体の数",
  "description": "農業の所得が世帯の所得の半分以上で、65歳未満で年60日以上農業をする世帯員がいる個人経営体の数。",
  "note": "個人経営体は、世帯で農業をする経営体（法人にしたものを除く）。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926068",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926068"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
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
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
