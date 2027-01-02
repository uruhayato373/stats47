import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sportsToyInstrumentStoreInventory: MetricConfig = {
  "key": "sports-toy-instrument-store-inventory",
  "title": "スポーツ用品・おもちゃ・楽器の店の商品手持額",
  "description": "商業統計調査と経済センサス‐活動調査の産業分類別の集計で、「スポーツ用品・がん具・娯楽用品・楽器小売業」に分類される事業所の商品手持額。",
  "note": "事業所が販売する目的で持っていた在庫の商品の金額。値が伏せられた地域は順位に含まれない。2007年と2014年は商業統計調査、ほかの年は経済センサス‐活動調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389829",
    "cdCat01": "340",
    "cdCat02": "15250",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389829"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003389836",
    "cdTab": "10040",
    "cdCat01": "15250",
    "displayName": "経済センサス‐活動調査"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2012
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014349",
        "cdCat01": "020010000",
        "cdCat02": "050000000",
        "cdCat03": "605",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014408",
        "cdCat01": "050000000",
        "cdCat02": "605",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014408"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
