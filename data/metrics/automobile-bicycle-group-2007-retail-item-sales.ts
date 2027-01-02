import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const automobileBicycleGroup2007RetailItemSales: MetricConfig = {
  "key": "automobile-bicycle-group-2007-retail-item-sales",
  "title": "自動車・自転車の商品の小売販売額",
  "subtitle": "品目をまとめた集計・2007年調査の区分",
  "description": "商業統計調査の品目別の集計で、小売の事業所が販売した「自動車・自転車」に含まれる品目の金額の合計。業種を問わず数えている。",
  "note": "調査の前の1年間の販売額。値が伏せられた地域は順位に含まれない。2014年以降の調査とは品目の区分が違うため、別の指標にしている。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014455",
    "cdCat01": "030000000",
    "cdCat02": "58",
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
