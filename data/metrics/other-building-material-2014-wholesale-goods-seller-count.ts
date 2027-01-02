import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherBuildingMaterial2014WholesaleGoodsSellerCount: MetricConfig = {
  "key": "other-building-material-2014-wholesale-goods-seller-count",
  "title": "その他の建築材料を扱う卸売事業所の数",
  "description": "商業統計調査と経済センサス‐活動調査の品目別の集計で、「他の建築材料」を卸売で販売した事業所の数。業種を問わず数えている。",
  "note": "1つの事業所が扱う品目の分だけ、複数の品目で数えられる。2021年は経済センサス‐活動調査、2014年までは商業統計調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003265",
    "cdTab": "701-2021",
    "cdCat01": "53191",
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
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149507",
        "cdCat01": "0010200",
        "cdCat02": "53191",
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
  "subtitle": "2014年調査からの区分",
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
