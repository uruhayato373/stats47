import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const smartphoneInternetAccessHouseholdRate: MetricConfig = {
  "key": "smartphone-internet-access-household-rate",
  "title": "スマートフォンでインターネットを使う世帯の割合",
  "description": "通信利用動向調査で、世帯の誰かがインターネットを使う機器としてスマートフォンを挙げた世帯の割合。複数回答。",
  "note": "標本調査。2016年の県ごとの回答は150〜403世帯で、差の小さい順位は入れ替わりうる。分母はインターネットを利用した人がいる世帯。全世帯に占める割合ではない。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161406",
    "cdTab": "00100",
    "cdCat01": "150",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161406"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2016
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
