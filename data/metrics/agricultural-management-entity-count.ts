import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalManagementEntityCount: MetricConfig = {
  "key": "agricultural-management-entity-count",
  "title": "農業経営体数",
  "subtitle": "個人経営体と団体経営体の合計",
  "description": "農産物の生産や農作業の受託を一定の規模以上で行う経営体の数。経営耕地が30a以上の世帯や法人などを数える。",
  "note": "2020年2月1日現在（農林業センサス）。",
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
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "agriculture-forestry-census",
  "isActive": true,
};
