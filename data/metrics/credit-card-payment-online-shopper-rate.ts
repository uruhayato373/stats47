import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const creditCardPaymentOnlineShopperRate: MetricConfig = {
  "key": "credit-card-payment-online-shopper-rate",
  "title": "ネット購入をクレジットカードで払う人の割合",
  "description": "通信利用動向調査で、インターネットで商品を購入する際の決済手段に「クレジットカード払い（代金引換時の利用を除く）」を挙げた人の割合。",
  "note": "標本調査。2015年の県ごとの回答は121〜421人で、差の小さい順位は入れ替わりうる。分母はインターネットで商品などを購入したことがある15歳以上の人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162604",
    "cdTab": "00100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162604"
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
    "from": 2011,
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
