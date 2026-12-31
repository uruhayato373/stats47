import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const recreationalCharterBoatCustomers: MetricConfig = {
  "key": "recreational-charter-boat-customers",
  "title": "釣り船（遊漁船）の年間利用者数",
  "description": "遊漁船業を営む個人経営体の遊漁船を1年間に利用した延べ人数。",
  "note": "海に面した39都道府県が対象。漁業の個人経営体が営む遊漁船が対象で、漁業をしない遊漁船業者は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003122642",
    "cdTab": "141",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003122642"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122182",
        "cdTab": "141",
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122182"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2013,
    "reason": "e-Stat のデータベースに2013年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
