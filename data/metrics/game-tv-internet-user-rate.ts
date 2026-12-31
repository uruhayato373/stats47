import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const gameTvInternetUserRate: MetricConfig = {
  "key": "game-tv-internet-user-rate",
  "title": "ゲーム機やテレビでインターネットを使う人の割合",
  "description": "通信利用動向調査で、インターネット利用者のうちゲーム機やテレビなどから利用する人の割合。複数回答。",
  "note": "標本調査。2016年の県ごとの回答は294〜1145人で、差の小さい順位は入れ替わりうる。分母は利用機器の設問に回答したインターネット利用者（6歳以上）。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162459",
    "cdTab": "00100",
    "cdCat01": "220",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162459"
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
    "from": 2010,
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
