import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dataBroadcastingParticipationUseHouseholdRate: MetricConfig = {
  "key": "data-broadcasting-participation-use-household-rate",
  "title": "データ放送でクイズなどの番組に参加する世帯の割合",
  "description": "通信利用動向調査で、データ放送の利用目的に「クイズやアンケートなど番組企画への参加」を挙げた世帯の割合。",
  "note": "標本調査。2015年の県ごとの回答は96〜259世帯で、差の小さい順位は入れ替わりうる。分母はデータ放送の機能を利用している世帯。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161470",
    "cdTab": "00100",
    "cdCat01": "140",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161470"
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
    "from": 2013,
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
