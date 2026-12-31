import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobilePersonalInfoLeakAnxietyRate: MetricConfig = {
  "key": "mobile-personal-info-leak-anxiety-rate",
  "title": "スマホから個人情報が漏れるのが不安な人の割合",
  "description": "通信利用動向調査で、セキュリティ面の具体的な不安の内容に「電話番号や位置情報などの個人情報の漏えい」を挙げた人の割合。",
  "note": "標本調査。2015年の県ごとの回答は133〜380人で、差の小さい順位は入れ替わりうる。分母はスマートフォンやタブレット利用のセキュリティに不安を感じる人。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162708",
    "cdTab": "00100",
    "cdCat01": "150",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162708"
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
    "from": 2012,
    "to": 2015
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
