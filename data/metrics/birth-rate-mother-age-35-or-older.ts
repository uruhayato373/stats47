import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthRateMotherAge35OrOlder: MetricConfig = {
  "key": "birth-rate-mother-age-35-or-older",
  "title": "35歳以上の母から生まれた子の割合",
  "description": "生まれた子のうち、母の年齢が35歳以上だった子の割合。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411631",
    "cdCat02": "00100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00260",
        "00280",
        "00300",
        "00310"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411631"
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
