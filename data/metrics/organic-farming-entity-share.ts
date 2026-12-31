import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const organicFarmingEntityShare: MetricConfig = {
  "key": "organic-farming-entity-share",
  "title": "有機農業に取り組む農業経営体の割合",
  "description": "農業経営体のうち、有機農業で作物を作付け・栽培しているものの割合。",
  "note": "有機農業は、化学肥料と農薬を使わず、遺伝子組換え技術も使わない農業。認証の有無は問わない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926064",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "003"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926064"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
