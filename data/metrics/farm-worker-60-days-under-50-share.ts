import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmWorker60DaysUnder50Share: MetricConfig = {
  "key": "farm-worker-60-days-under-50-share",
  "title": "農業に年60日以上働く家族や役員に占める50歳未満の割合",
  "description": "農業に年60日以上従事した世帯員・役員のうち、15〜49歳の人の割合。",
  "note": "農業経営体の世帯員と、法人などの役員・構成員（経営主を含む）を数える。雇われて働く人は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926047",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926047"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072866",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002",
        "1003",
        "1004",
        "1005",
        "1006",
        "1007",
        "1008"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-26",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072866"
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
