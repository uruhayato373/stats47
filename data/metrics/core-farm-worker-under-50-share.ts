import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coreFarmWorkerUnder50Share: MetricConfig = {
  "key": "core-farm-worker-under-50-share",
  "title": "基幹的農業従事者に占める50歳未満の割合",
  "description": "ふだん仕事として主に自営の農業に従事している世帯員のうち、15〜49歳の人の割合。",
  "note": "個人経営体は、世帯で農業をする経営体（法人にしたものを除く）。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926075",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926075"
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
