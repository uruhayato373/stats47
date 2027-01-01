import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignCoupleDivorceCount: MetricConfig = {
  "key": "foreign-couple-divorce-count",
  "title": "日本にいる外国人どうしの離婚件数",
  "description": "夫と妻の両方が外国籍の離婚の届出件数。",
  "note": "対象は日本にいる外国人で、日本人の出生・死亡などとは別に集計されたもの。住所がある都道府県で数える。日本人と外国人の離婚は含まない。件数が少ない県は順位が年ごとに動きやすい。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003458106",
    "cdCat01": "210",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003458106"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
