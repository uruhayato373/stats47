import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmWorker60DaysAged65PlusShare: MetricConfig = {
  "key": "farm-worker-60-days-aged-65-plus-share",
  "title": "農業に年60日以上働く家族や役員に占める65歳以上の割合",
  "description": "農業に年60日以上従事した世帯員・役員のうち、65歳以上の人の割合。",
  "note": "農業経営体の世帯員と、法人などの役員・構成員（経営主を含む）を数える。雇われて働く人は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926047",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "012",
        "013",
        "014",
        "015",
        "016"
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
        "1012",
        "1013",
        "1014",
        "1015",
        "1016"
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
    "colorScheme": "interpolateReds",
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
