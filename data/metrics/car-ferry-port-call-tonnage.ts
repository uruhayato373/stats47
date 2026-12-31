import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const carFerryPortCallTonnage: MetricConfig = {
  "key": "car-ferry-port-call-tonnage",
  "title": "フェリーの入港総トン数",
  "description": "県内の港に入港した自動車航送船（フェリー）の総トン数の合計。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。外国航路と内国航路の合計。",
  "unit": "総トン",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130773",
    "cdTab": "130",
    "cdCat01": "100",
    "cdCat02": "140",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130773"
  },
  "denominator": "none",
  "surveyId": "port-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "総トン/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
