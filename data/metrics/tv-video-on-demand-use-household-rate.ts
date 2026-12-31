import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tvVideoOnDemandUseHouseholdRate: MetricConfig = {
  "key": "tv-video-on-demand-use-household-rate",
  "title": "テレビで動画配信サービスを使う世帯の割合",
  "description": "通信利用動向調査で、デジタル放送受信機器を使ってVOD（ビデオ・オン・デマンド）などの配信番組を利用している世帯の割合。",
  "note": "標本調査。2012年の県ごとの回答は285〜621世帯で、差の小さい順位は入れ替わりうる。分母はデジタルテレビ放送の受信機器を持つ世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161668",
    "cdTab": "00100",
    "cdCat01": "120",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161668"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2012年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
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
