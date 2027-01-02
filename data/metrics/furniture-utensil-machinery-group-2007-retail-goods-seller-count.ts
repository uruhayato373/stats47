import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const furnitureUtensilMachineryGroup2007RetailGoodsSellerCount: MetricConfig = {
  "key": "furniture-utensil-machinery-group-2007-retail-goods-seller-count",
  "title": "家具・じゅう器・機械器具の商品を扱う小売事業所の延べ数",
  "subtitle": "品目ごとに数えた合計・2007年調査の区分",
  "description": "商業統計調査の品目別の集計で、「家具・じゅう器・機械器具」に含まれる品目を小売で販売した事業所の数を品目ごとに数えて足し合わせた値。",
  "note": "1つの事業所が扱う品目の分だけ、複数の品目で数えられる。2014年以降の調査とは品目の区分が違うため、別の指標にしている。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014455",
    "cdCat01": "010000000",
    "cdCat02": "59",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014455"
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
