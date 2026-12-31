import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const noOnlineShoppingReasonCardWorryRate: MetricConfig = {
  "key": "no-online-shopping-reason-card-worry-rate",
  "title": "カード番号が不安でネットで買わない人の割合",
  "description": "通信利用動向調査で、インターネットで購入や取引をしない理由に「クレジット番号の情報を流すことに不安がある」を挙げた人の割合。",
  "note": "標本調査。2011年の県ごとの回答は195〜462人で、差の小さい順位は入れ替わりうる。分母はインターネット利用者のうち、ネットで商品の購入や金融取引をしない15歳以上の人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003163052",
    "cdTab": "00100",
    "cdCat01": "130",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003163052"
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
    "from": 2010,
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
