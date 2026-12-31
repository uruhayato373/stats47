import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneSecurityAnxietyUserRate: MetricConfig = {
  "key": "smartphone-security-anxiety-user-rate",
  "title": "スマホ利用のセキュリティに不安を感じる人の割合",
  "description": "通信利用動向調査で、スマートフォンやタブレット型端末でネットを使う人のうち、セキュリティ面の不安を感じる人の割合。",
  "note": "標本調査。2015年の県ごとの回答は198〜567人で、差の小さい順位は入れ替わりうる。分母はスマートフォンまたはタブレット型端末でインターネットを使う人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162686",
    "cdTab": "00100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162686"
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
    "from": 2015,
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
