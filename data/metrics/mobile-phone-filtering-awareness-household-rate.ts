import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mobilePhoneFilteringAwarenessHouseholdRate: MetricConfig = {
  "key": "mobile-phone-filtering-awareness-household-rate",
  "title": "携帯電話のフィルタリングを知っている世帯の割合",
  "description": "通信利用動向調査で、携帯電話やスマートフォンのフィルタリングソフト・サービスを「よく知っている」「聞いたことはある」と答えた世帯の割合の合計。",
  "note": "標本調査。2012年の県ごとの回答は287〜625世帯で、差の小さい順位は入れ替わりうる。対象は世帯主が20歳以上の世帯。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161663",
    "cdTab": "00100",
    "cdCat09": "130",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "110",
        "120"
      ]
    },
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161663"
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
    "from": 2011,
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
