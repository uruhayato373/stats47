import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onlineShoppingReasonRareGoodsRate: MetricConfig = {
  "key": "online-shopping-reason-rare-goods-rate",
  "title": "店にない商品があるからネットで買う人の割合",
  "description": "通信利用動向調査で、インターネットで商品を購入する理由に「一般の商店ではあまり扱われない商品でも購入できるから」を挙げた人の割合。",
  "note": "標本調査。2011年の県ごとの回答は197〜472人で、差の小さい順位は入れ替わりうる。分母はインターネットで商品などを購入したことがある15歳以上の人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003163011",
    "cdTab": "00100",
    "cdCat01": "160",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003163011"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2011年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2011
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
