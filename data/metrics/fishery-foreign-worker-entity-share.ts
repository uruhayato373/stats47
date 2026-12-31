import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryForeignWorkerEntityShare: MetricConfig = {
  "key": "fishery-foreign-worker-entity-share",
  "title": "外国人が海上作業で働く漁業経営体の割合",
  "description": "海上作業に雇用者がいる経営体のうち、外国人の雇用者がいる経営体の割合。",
  "note": "海に面した39都道府県が対象。分母は雇用者がいる経営体。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002144769",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1005",
        "1006"
      ],
      "denominatorCodes": [
        "1003"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002144769"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001864234",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005",
            "006"
          ],
          "denominatorCodes": [
            "003"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001864234"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
      2023
    ]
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
