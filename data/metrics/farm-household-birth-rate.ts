import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmHouseholdBirthRate: MetricConfig = {
  "key": "farm-household-birth-rate",
  "title": "農家世帯に生まれた子の割合",
  "description": "生まれた子のうち、出生時の世帯の主な仕事が農家世帯だった子の割合。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。農家世帯は、農業だけか、農業とその他の仕事を持つ世帯。仕事不詳の世帯は分母に含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412059",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00110"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412059"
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
