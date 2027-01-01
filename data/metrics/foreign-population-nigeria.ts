import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationNigeria: MetricConfig = {
  "key": "foreign-population-nigeria",
  "title": "外国人人口",
  "subtitle": "ナイジェリア",
  "description": "県内に住むナイジェリア国籍の人の数。",
  "note": "国勢調査に回答した人の集計で、国籍が分からない人がいるため在留外国人統計の人数とは一致しない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066054",
    "cdCat03": "1501",
    "cdCat01": "0",
    "cdCat02": "00",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066054"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [2000],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033606",
        "cdCat01": "000",
        "cdCat02": "T01",
        "cdCat03": "044",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033606"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2000, 2025]},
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
