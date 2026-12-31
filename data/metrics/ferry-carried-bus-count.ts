import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ferryCarriedBusCount: MetricConfig = {
  "key": "ferry-carried-bus-count",
  "title": "フェリーで運ばれるバスの台数",
  "description": "県内の港でフェリーに載せ降ろしされたバスの台数。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。",
  "unit": "台",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130796",
    "cdCat01": "110",
    "cdCat02": "100",
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130796"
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
        "unit": "台/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
