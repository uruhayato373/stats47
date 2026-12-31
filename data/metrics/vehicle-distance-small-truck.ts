import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vehicleDistanceSmallTruck: MetricConfig = {
  "key": "vehicle-distance-small-truck",
  "title": "小型貨物車の走行距離の合計",
  "description": "県内に登録された小型貨物車が1年間に走った距離の合計。",
  "note": "自動車の登録地で県を分けた標本調査の推計。給油した県や走った県とは一致しない。",
  "unit": "千km",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181441",
    "cdTab": "0020",
    "cdCat01": "120",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "110",
        "120",
        "130"
      ]
    },
    "displayName": "自動車燃料消費量調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003181441"
  },
  "denominator": "none",
  "surveyId": "motor-vehicle-fuel-consumption-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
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
        "unit": "千km/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
