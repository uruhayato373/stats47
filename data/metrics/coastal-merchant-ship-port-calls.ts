import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const coastalMerchantShipPortCalls: MetricConfig = {
  "key": "coastal-merchant-ship-port-calls",
  "title": "国内航路の商船の入港隻数",
  "description": "県内の港に入港した内航商船の延べ隻数（総トン数5トン以上の船）。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。",
  "unit": "隻",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130773",
    "cdTab": "110",
    "cdCat02": "130",
    "cdCat03": "120",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "170",
        "180"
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
    "from": 2005,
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
        "unit": "隻/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
