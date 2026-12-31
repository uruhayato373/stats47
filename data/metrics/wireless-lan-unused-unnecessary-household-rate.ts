import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wirelessLanUnusedUnnecessaryHouseholdRate: MetricConfig = {
  "key": "wireless-lan-unused-unnecessary-household-rate",
  "title": "必要がないので無線LANを使わない世帯の割合",
  "description": "通信利用動向調査で、家庭内の無線LANを利用しない理由に「あまり使わない、必要がない」を挙げた世帯の割合。",
  "note": "標本調査。2011年の県ごとの回答は150〜259世帯で、差の小さい順位は入れ替わりうる。分母は家庭内で無線LANを使っておらず、導入の予定もない世帯。複数回答。",
  "unit": "％",
  "category": "ict",
  "source": {
    "kind": "estat",
    "statsDataId": "0003161764",
    "cdTab": "00100",
    "cdCat01": "140",
    "displayName": "通信利用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003161764"
  },
  "denominator": "none",
  "surveyId": "communications-usage-trend-survey",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat の県別の表で、この項目の値があるのは2011年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2011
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
