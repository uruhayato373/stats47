import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmRegularEmployeeUnder45Share: MetricConfig = {
  "key": "farm-regular-employee-under-45-share",
  "title": "農業の常雇いに占める45歳未満の割合",
  "description": "農業経営体の常雇いのうち、15〜44歳の人の割合。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926052",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926052"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072869",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002",
        "1003",
        "1004",
        "1005",
        "1006",
        "1007"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-29",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072869"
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
