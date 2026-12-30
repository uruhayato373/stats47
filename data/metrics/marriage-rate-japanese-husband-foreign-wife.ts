import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriageRateJapaneseHusbandForeignWife: MetricConfig = {
  "key": "marriage-rate-japanese-husband-foreign-wife",
  "title": "妻が外国人の結婚の割合",
  "description": "婚姻件数のうち、夫が日本人で妻が外国人の婚姻の割合。",
  "note": "分母は夫妻とも日本人の婚姻と、夫妻の一方が外国人の婚姻の合計。夫妻とも外国人の婚姻は含まれない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411851",
    "cdTab": "10270",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00150"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411851"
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
