import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mothersAgeAtChildbirth: MetricConfig = {
  "key": "mothers-age-at-childbirth",
  "title": "出生時の母の平均年齢",
  "description": "子が生まれたときの母の年齢の平均 (出生順位を問わない全体)。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。第1子だけの平均年齢より高くなる。",
  "unit": "歳",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411610",
    "cdCat01": "00100",
    "cdCat02": "00110",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411610"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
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
