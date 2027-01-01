import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmWorker60DaysFemaleShare: MetricConfig = {
  "key": "farm-worker-60-days-female-share",
  "title": "農業に年60日以上働く家族や役員に占める女性の割合",
  "description": "農業に年60日以上従事した世帯員・役員のうち、女性の割合。",
  "note": "農業経営体の世帯員と、法人などの役員・構成員（経営主を含む）を数える。雇われて働く人は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926047",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "033"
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
    "statsDataId": "0002072865",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1013"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-25",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072865"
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
