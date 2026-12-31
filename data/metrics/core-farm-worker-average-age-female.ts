import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coreFarmWorkerAverageAgeFemale: MetricConfig = {
  "key": "core-farm-worker-average-age-female",
  "title": "女性の基幹的農業従事者の平均年齢",
  "description": "仕事が主に自営農業の世帯員のうち、女性の平均年齢。個人経営体が対象。",
  "note": "2月1日現在の調査。5年ごとに行う。",
  "unit": "歳",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926076",
    "cdCat02": "006",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926076"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063422",
    "cdCat02": "1006",
    "areaTables": "agri-census-2020-42",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063422"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926076",
        "cdCat02": "015",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926076"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2015,
      2020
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
