import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const vehicleGasolineConsumption: MetricConfig = {
  "key": "vehicle-gasoline-consumption",
  "title": "自動車が使うガソリンの量",
  "description": "県内に登録された自動車が1年間に使ったガソリンの量。",
  "note": "自動車の登録地で県を分けた標本調査の推計。給油した県や走った県とは一致しない。",
  "unit": "kl",
  "category": "energy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003181441",
    "cdTab": "0010",
    "cdCat01": "100",
    "cdCat02": "110",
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
        "unit": "kl/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
