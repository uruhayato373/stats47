import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const petroleumProductsSeaborneCargo: MetricConfig = {
  "key": "petroleum-products-seaborne-cargo",
  "title": "石油製品の海上出入貨物量",
  "description": "県内の港で積み降ろした石油製品の量。輸出、輸入、国内の移出と移入の合計。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。石油の区分は後に細かく分けられ、この区分の値は途中で終わる。",
  "unit": "t",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130739",
    "cdCat01": "05321",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "110",
        "120",
        "130",
        "140"
      ]
    },
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130739"
  },
  "denominator": "none",
  "surveyId": "port-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "港湾調査の品種の区分が変わり、この区分の値は2017年で終わる"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2017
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
        "unit": "t/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
