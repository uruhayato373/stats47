import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onlinePurchaseMapInfoServiceRate: MetricConfig = {
  "key": "online-purchase-map-info-service-rate",
  "title": "ネットで地図・交通情報サービスを買う人の割合",
  "description": "通信利用動向調査で、インターネットで購入した物品・サービスに「地図・交通情報提供サービス」を挙げた人の割合。",
  "note": "標本調査。2015年の県ごとの回答は121〜421人で、差の小さい順位は入れ替わりうる。分母はインターネットで商品などを購入したことがある15歳以上の人。複数回答。2012年以前は水準が大きく違うため含めない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162602",
    "cdTab": "00100",
    "cdCat01": "390",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162602"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2015年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2015
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
