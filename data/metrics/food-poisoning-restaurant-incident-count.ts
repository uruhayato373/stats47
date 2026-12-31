import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodPoisoningRestaurantIncidentCount: MetricConfig = {
  "key": "food-poisoning-restaurant-incident-count",
  "title": "飲食店で起きた食中毒の件数",
  "description": "原因の施設が飲食店だった食中毒の事件の件数。",
  "note": "保健所に届け出られた食中毒の集計。大きな事件が1件あると患者数が大きく増える。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348349",
    "cdTab": "100",
    "cdCat01": "320",
    "displayName": "食中毒統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348349"
  },
  "denominator": "none",
  "surveyId": "food-poisoning-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
