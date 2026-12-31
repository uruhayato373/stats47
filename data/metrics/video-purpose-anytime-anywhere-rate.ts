import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const videoPurposeAnytimeAnywhereRate: MetricConfig = {
  "key": "video-purpose-anytime-anywhere-rate",
  "title": "好きな時と場所で見たくて動画配信を使う人の割合",
  "description": "通信利用動向調査で、映像・音声コンテンツサービスの利用目的に「自分の好きな時間や場所で視聴できるから」を挙げた利用者の割合。複数回答。",
  "note": "標本調査。2015年の県ごとの回答は129〜480人で、差の小さい順位は入れ替わりうる。分母はインターネットで映像・音声コンテンツを利用する人。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003162684",
    "cdTab": "00100",
    "cdCat01": "150",
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003162684"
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
    "from": 2011,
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
