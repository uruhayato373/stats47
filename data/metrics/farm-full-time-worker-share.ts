import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmFullTimeWorkerShare: MetricConfig = {
  "key": "farm-full-time-worker-share",
  "title": "年250日以上農業をする人の割合",
  "description": "年60日以上農業に従事した世帯員・役員・構成員のうち、250日以上従事した人の割合。",
  "note": "2020年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926045",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "006"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926045"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063405",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1006"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-25",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063405"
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
