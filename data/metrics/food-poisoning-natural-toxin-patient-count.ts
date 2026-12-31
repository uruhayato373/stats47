import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foodPoisoningNaturalToxinPatientCount: MetricConfig = {
  "key": "food-poisoning-natural-toxin-patient-count",
  "title": "自然毒による食中毒の患者数",
  "description": "毒キノコやフグなど、自然の毒が原因の食中毒の患者の数。",
  "note": "保健所に届け出られた食中毒の集計。大きな事件が1件あると患者数が大きく増える。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348348",
    "cdTab": "110",
    "cdCat01": "370",
    "displayName": "食中毒統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348348"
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
