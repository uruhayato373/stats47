import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const tvRemoteRecordingInterestHouseholdRate: MetricConfig = {
  "key": "tv-remote-recording-interest-household-rate",
  "title": "テレビの録画予約・録画視聴サービスを使いたい世帯の割合",
  "description": "通信利用動向調査で、デジタルテレビ放送のサービスの利用意向で「録画予約や録画した番組の視聴を利用してみたい」とした世帯の割合。",
  "note": "標本調査。2014年の県ごとの回答は218〜436世帯で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161589",
    "cdTab": "00100",
    "cdCat01": "160",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161589"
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
    "from": 2013,
    "to": 2014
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
