import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const snsPurposeKeepingAcquaintancesRate: MetricConfig = {
  "key": "sns-purpose-keeping-acquaintances-rate",
  "title": "知人との連絡にSNSを使う人の割合",
  "description": "通信利用動向調査で、SNSの利用目的に「従来からの知人とのコミュニケーションのため」を挙げたSNS利用者の割合。複数回答。",
  "note": "標本調査。2015年の県ごとの回答は136〜415人で、差の小さい順位は入れ替わりうる。分母はソーシャルネットワーキングサービス（SNS）の利用者。2012年以前は無回答が多く水準が違うため含めない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162608",
    "cdTab": "00100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162608"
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
