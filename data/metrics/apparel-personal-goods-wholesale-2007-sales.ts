import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const apparelPersonalGoodsWholesale2007Sales: MetricConfig = {
  "key": "apparel-personal-goods-wholesale-2007-sales",
  "title": "衣服・身の回り品の卸売の年間販売額",
  "subtitle": "2007年調査の区分",
  "description": "商業統計調査の産業分類別の集計で、「衣服・身の回り品卸売業」に分類される事業所の年間商品販売額。",
  "note": "調査の前の1年間の販売額。値が伏せられた地域は順位に含まれない。2014年以降の調査とは産業の区分が違うため、別の指標にしている。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014349",
    "cdCat01": "020010000",
    "cdCat02": "030000000",
    "cdCat03": "502",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003014408",
    "cdCat01": "030000000",
    "cdCat02": "502",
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
