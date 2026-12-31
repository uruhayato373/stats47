import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateGovernmentWebsiteUserRate: MetricConfig = {
  "key": "corporate-government-website-user-rate",
  "title": "企業や官公庁のホームページを見る人の割合",
  "description": "通信利用動向調査で、過去1年間の利用機能・目的に「企業・政府などのホームページ・ブログの閲覧や書き込み」を挙げたインターネット利用者の割合。複数回答。",
  "note": "標本調査。2014年の県ごとの回答は327〜956人で、差の小さい順位は入れ替わりうる。分母は過去1年間にインターネットを利用した6歳以上の人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162600",
    "cdTab": "00100",
    "cdCat01": "170",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162600"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2014年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2014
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
