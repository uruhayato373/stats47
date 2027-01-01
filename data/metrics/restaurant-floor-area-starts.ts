import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const restaurantFloorAreaStarts: MetricConfig = {
  "key": "restaurant-floor-area-starts",
  "title": "飲食業の建物の着工床面積",
  "description": "年度中に工事が始まった飲食サービス業用の建築物の床面積の合計。",
  "note": "年度 (4月〜翌3月) の合計。新築・増築・改築を合わせた値。大きな建物が1棟着工するだけで、その年度の値が大きく増える。建物を使う産業で分けた値で、建物の使いみちで分けた「店舗」とは区分が違う。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003117503",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat02": "58",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003117503"
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114493",
        "cdCat01": "11",
        "cdCat02": "58",
        "cdTab": "13",
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114493"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
        "unit": "m²/10万人",
        "decimalPlaces": 0
      }
    ]
  },
  "isActive": true,
};
