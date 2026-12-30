import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const birthRateJapaneseMotherForeignFather: MetricConfig = {
  "key": "birth-rate-japanese-mother-foreign-father",
  "title": "父が外国人の出生の割合",
  "description": "出生数のうち、母が日本人で父が外国人の子の割合。",
  "note": "分母は父母とも日本人の出生と、父母の一方が外国人の出生の合計。父母とも外国人の子は含まれない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411622",
    "cdTab": "10040",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00250"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411622"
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
  "isActive": true,
};
