import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementBeautificationActivityCount: MetricConfig = {
  "key": "rural-settlement-beautification-activity-count",
  "title": "環境美化の活動をする農業集落の数",
  "description": "寄り合いで話し合ったうえで、環境美化や自然環境を守る活動をしている農業集落の数。",
  "note": "2020年2月1日現在の調査。",
  "unit": "集落",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931621",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931621"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063455",
    "cdCat02": "1002",
    "areaTables": "agri-census-2020-75",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063455"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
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
