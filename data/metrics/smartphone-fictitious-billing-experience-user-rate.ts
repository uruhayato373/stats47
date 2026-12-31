import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneFictitiousBillingExperienceUserRate: MetricConfig = {
  "key": "smartphone-fictitious-billing-experience-user-rate",
  "title": "スマホで架空請求メールを受けたことがある人の割合",
  "description": "通信利用動向調査で、スマートフォンやタブレットの利用で架空請求メールを受信した経験がある人の割合。",
  "note": "標本調査。2014年の県ごとの回答は174〜533人で、差の小さい順位は入れ替わりうる。分母はスマートフォンまたはタブレット型端末でインターネットを使う人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162694",
    "cdTab": "00100",
    "cdCat01": "140",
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
    "lastYear": 2014,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2014年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2014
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
