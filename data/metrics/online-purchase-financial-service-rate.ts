import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onlinePurchaseFinancialServiceRate: MetricConfig = {
  "key": "online-purchase-financial-service-rate",
  "title": "ネットで銀行・証券・保険の取引をする購入者の割合",
  "description": "通信利用動向調査で、インターネットで購入した物品・サービスに「インターネットによる銀行・証券・保険の取引など」を挙げた人の割合。",
  "note": "標本調査。2012年の県ごとの回答は194〜555人で、差の小さい順位は入れ替わりうる。分母はインターネットで商品などを購入したことがある15歳以上の人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162602",
    "cdTab": "00100",
    "cdCat01": "200",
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
    "lastYear": 2012,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2012年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2012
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
