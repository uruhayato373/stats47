import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonHomeElectricalEquipmentWholesaleGoodsSales: MetricConfig = {
  "key": "non-home-electrical-equipment-wholesale-goods-sales",
  "title": "電気機械器具（家庭用電気機械器具を除く）の卸売販売額",
  "description": "商業統計調査と経済センサス‐活動調査の品目別の集計で、卸売の事業所が販売した「電気機械器具（家庭用電気機械器具を除く）」の金額。業種を問わず、その品を売った事業所の分を合わせている。",
  "note": "調査の前の1年間の販売額。値が伏せられた地域は順位に含まれない。2021年は経済センサス‐活動調査、2014年までは商業統計調査の値で、調査の方法が違うため前後をそのまま比べられない。2007年の値は、e-Stat の表に収録されている北海道・青森県・岩手県・宮城県・秋田県とその市区町村の分だけ。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003265",
    "cdTab": "703-2021",
    "cdCat01": "54321",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003265"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2014,
      2021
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
        "statsDataId": "0003014454",
        "cdCat01": "030000000",
        "cdCat02": "53321",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014454"
      },
      "entities": [
        "prefecture",
        "city"
      ],
      "reason": "同じ品目の別の回の表の値を足す (商業統計調査の品目別の集計。値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149507",
        "cdCat01": "0031000",
        "cdCat02": "54321",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149507"
      },
      "entities": [
        "prefecture",
        "city"
      ],
      "reason": "同じ品目の別の回の表の値を足す (商業統計調査の品目別の集計。値のつながりを確認)"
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
