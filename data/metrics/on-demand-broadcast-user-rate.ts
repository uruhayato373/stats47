import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const onDemandBroadcastUserRate: MetricConfig = {
  "key": "on-demand-broadcast-user-rate",
  "title": "番組や映画のオンデマンド配信を使う人の割合",
  "description": "通信利用動向調査で、過去1年間の利用機能・目的に「ラジオ、テレビ番組、映画などのオンデマンド配信サービスの利用」を挙げたインターネット利用者の割合。複数回答。",
  "note": "標本調査。2016年の県ごとの回答は307〜1178人で、差の小さい順位は入れ替わりうる。分母は過去1年間にインターネットを利用した6歳以上の人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162600",
    "cdTab": "00100",
    "cdCat01": "320",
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
