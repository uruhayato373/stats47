import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherApparelPersonalGoods2007WholesaleGoodsSales: MetricConfig = {
  "key": "other-apparel-personal-goods-2007-wholesale-goods-sales",
  "title": "その他の衣服・身の回り品の卸売販売額",
  "subtitle": "2007年調査の区分",
  "description": "商業統計調査の品目別の集計で、卸売の事業所が販売した「他の衣服・身の回り品」の金額。業種を問わず、その品を売った事業所の分を合わせている。",
  "note": "調査の前の1年間の販売額。値が伏せられた地域は順位に含まれない。2014年以降の調査とは品目の区分が違うため、別の指標にしている。2007年の値は、e-Stat の表に収録されている北海道・青森県・岩手県・宮城県・秋田県とその市区町村の分だけ。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014454",
    "cdCat01": "030000000",
    "cdCat02": "50291",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014454"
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
