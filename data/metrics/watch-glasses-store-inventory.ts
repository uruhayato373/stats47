import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const watchGlassesStoreInventory: MetricConfig = {
  "key": "watch-glasses-store-inventory",
  "title": "時計店・眼鏡店の商品手持額",
  "description": "商業統計調査と経済センサス‐活動調査の産業分類別の集計で、「時計・眼鏡・光学機械小売業」に分類される事業所の商品手持額。",
  "note": "事業所が販売する目的で持っていた在庫の商品の金額。値が伏せられた地域は順位に含まれない。2007年と2014年は商業統計調査、ほかの年は経済センサス‐活動調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014349",
    "cdCat01": "020010000",
    "cdCat02": "050000000",
    "cdCat03": "607",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003014408",
    "cdCat01": "050000000",
    "cdCat02": "607",
    "displayName": "商業統計調査"
  },
  "surveyId": "commercial-statistics",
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
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389829",
        "cdCat01": "340",
        "cdCat02": "15310",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389829"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
