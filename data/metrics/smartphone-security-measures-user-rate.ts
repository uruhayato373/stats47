import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneSecurityMeasuresUserRate: MetricConfig = {
  "key": "smartphone-security-measures-user-rate",
  "title": "スマホのセキュリティ対策をしている人の割合",
  "description": "通信利用動向調査で、スマートフォンやタブレット型端末でネットを使う人のうち、セキュリティ対策を行っている人の割合。",
  "note": "標本調査。2015年の県ごとの回答は198〜567人で、差の小さい順位は入れ替わりうる。分母はスマートフォンまたはタブレット型端末でインターネットを使う人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168806",
    "cdTab": "00100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168806"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "supplementalSources": [
    {
      "years": [
        2013,
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003162828",
        "cdTab": "00100",
        "cdCat01": "110",
        "displayName": "通信利用動向調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003162828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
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
