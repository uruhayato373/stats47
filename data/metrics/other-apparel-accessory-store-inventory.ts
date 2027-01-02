import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherApparelAccessoryStoreInventory: MetricConfig = {
  "key": "other-apparel-accessory-store-inventory",
  "title": "その他の衣服・身の回り品の店の商品手持額",
  "description": "商業統計調査の産業分類別の集計で、「その他の織物・衣服・身の回り品小売業」に分類される事業所の商品手持額。",
  "note": "事業所が販売する目的で持っていた在庫の商品の金額。値が伏せられた地域は順位に含まれない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014349",
    "cdCat01": "020010000",
    "cdCat02": "050000000",
    "cdCat03": "569",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003014408",
    "cdCat01": "050000000",
    "cdCat02": "569",
    "displayName": "商業統計調査"
  },
  "surveyId": "commercial-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
