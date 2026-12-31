import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const deathAge90OrOlderRate: MetricConfig = {
  "key": "death-age-90-or-older-rate",
  "title": "90歳以上で亡くなった人の割合",
  "description": "亡くなった人のうち、死亡時の年齢が90歳以上だった人の割合。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。高齢者が多い県ほど高くなりやすく、年齢構成の違いは調整していない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411685",
    "cdCat01": "00100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00420",
        "00430",
        "00440"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411685"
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
