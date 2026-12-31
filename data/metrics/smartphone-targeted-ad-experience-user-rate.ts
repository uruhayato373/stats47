import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneTargetedAdExperienceUserRate: MetricConfig = {
  "key": "smartphone-targeted-ad-experience-user-rate",
  "title": "閲覧履歴に基づく広告を経験した人の割合",
  "description": "通信利用動向調査で、スマートフォンやタブレットの利用でウェブ閲覧履歴などに関連する広告表示やメール送付を経験した人の割合。",
  "note": "標本調査。2015年の県ごとの回答は198〜567人で、差の小さい順位は入れ替わりうる。分母はスマートフォンまたはタブレット型端末でインターネットを使う人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162694",
    "cdTab": "00100",
    "cdCat01": "180",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162694"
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
