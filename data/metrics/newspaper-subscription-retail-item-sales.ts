import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newspaperSubscriptionRetailItemSales: MetricConfig = {
  "key": "newspaper-subscription-retail-item-sales",
  "title": "定期購読の新聞の小売販売額",
  "description": "経済センサス‐活動調査で、県内の小売事業所が販売した品目「新聞(定期購読されるものに限る)」の年間販売額の合計。",
  "note": "その品目を扱うすべての業種の小売事業所の販売額を合計する。事業所のある県で数え、買った人の住む県とは一致しない。販売額は調査の前の年の1年間の額。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003266",
    "cdTab": "703-2021",
    "cdCat01": "60631",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003266"
  },
  "denominator": "none",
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
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014455",
        "cdCat01": "030000000",
        "cdCat02": "60421",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014455"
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
        "statsDataId": "0003149508",
        "cdCat01": "0031000",
        "cdCat02": "60631",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149508"
      },
      "entities": [
        "prefecture",
        "city"
      ],
      "reason": "同じ品目の別の回の表の値を足す (商業統計調査の品目別の集計。値のつながりを確認)"
    }
  ]
};
