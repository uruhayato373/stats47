import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ruralSettlementLowFarmlandShare: MetricConfig = {
  "key": "rural-settlement-low-farmland-share",
  "title": "耕地が少ない農業集落の割合",
  "description": "農業集落のうち、土地に占める耕地の割合が10%に満たない集落の割合。",
  "note": "2020年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931607",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002",
        "012"
      ],
      "denominatorCodes": [
        "001",
        "012"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931607"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063446",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002",
        "1012"
      ],
      "denominatorCodes": [
        "1001",
        "1012"
      ]
    },
    "areaTables": "agri-census-2020-66",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063446"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
