import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vehicleDistancePrivateHybrid: MetricConfig = {
  "key": "vehicle-distance-private-hybrid",
  "title": "自家用ハイブリッド乗用車の走行距離の合計",
  "description": "県内に登録された自家用のハイブリッド乗用車が1年間に走った距離の合計。",
  "note": "自動車の登録地で県を分けた標本調査の推計。給油した県や走った県とは一致しない。",
  "unit": "千km",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181442",
    "cdTab": "0020",
    "cdCat01": "170",
    "cdCat02": "120",
    "cdCat03": "120",
    "cdCat04": "110",
    "displayName": "自動車燃料消費量調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003181442"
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
