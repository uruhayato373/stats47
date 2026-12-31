import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lateFirstMarriageRateHusband: MetricConfig = {
  "key": "late-first-marriage-rate-husband",
  "title": "40歳以上で初婚した夫の割合",
  "description": "初婚の夫のうち、40歳以上の人の割合。",
  "note": "その年に結婚生活に入り届け出た初婚の人が対象で、年齢は届出時のもの。日本における日本人の婚姻届を、夫の住所がある都道府県で数える。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411956",
    "cdCat02": "00100",
    "cdCat03": "00110",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00280",
        "00300",
        "00320",
        "00340",
        "00350",
        "00360",
        "00370",
        "00380",
        "00390"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411956"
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
