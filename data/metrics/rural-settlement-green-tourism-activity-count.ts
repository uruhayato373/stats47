import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementGreenTourismActivityCount: MetricConfig = {
  "key": "rural-settlement-green-tourism-activity-count",
  "title": "農村体験の観光に取り組む集落の数",
  "description": "グリーン・ツーリズム (農山村に泊まって体験する観光) に取り組む農業集落の数。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。その取り組みを寄り合いの議題にした集落が対象。",
  "unit": "集落",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931625",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931625"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072919",
    "cdCat02": "1002",
    "areaTables": "agri-census-2020-79",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072919"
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
