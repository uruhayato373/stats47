import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const allWholesaleGoodsBasisItemCount: MetricConfig = {
  "key": "all-wholesale-goods-basis-item-count",
  "title": "卸売事業所が扱う品目の延べ数",
  "subtitle": "品目ごとに数えた事業所の合計",
  "description": "商業統計調査と経済センサス‐活動調査の品目別の集計で、卸売の全品目について、品目ごとの事業所の数を足し合わせた値。",
  "note": "1つの事業所が扱う品目の分だけ、複数の品目で数えられる。2021年は経済センサス‐活動調査、2014年までは商業統計調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003266",
    "cdTab": "799-2021",
    "cdCat01": "I1",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003266"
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
        "statsDataId": "0003014455",
        "cdCat01": "010000000",
        "cdCat02": "5",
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
        "cdCat01": "0010200",
        "cdCat02": "1",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149508"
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
