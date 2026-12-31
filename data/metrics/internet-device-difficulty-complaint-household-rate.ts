import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const internetDeviceDifficultyComplaintHouseholdRate: MetricConfig = {
  "key": "internet-device-difficulty-complaint-household-rate",
  "title": "パソコンなどの操作が難しいと感じる世帯の割合",
  "description": "通信利用動向調査で、インターネットを利用していて感じる不満や利用しない理由に「パソコンなどの機器の操作が難しい」を挙げた世帯の割合。複数回答。",
  "note": "標本調査。2010年の県ごとの回答は305〜562世帯で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161816",
    "cdTab": "00100",
    "cdCat02": "100",
    "cdCat01": "150",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161816"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2010年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2010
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
