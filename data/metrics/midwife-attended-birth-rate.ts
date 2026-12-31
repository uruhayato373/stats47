import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const midwifeAttendedBirthRate: MetricConfig = {
  "key": "midwife-attended-birth-rate",
  "title": "助産師の立ち会いで生まれた子の割合",
  "description": "生まれた子のうち、出生証明書で出生の立会者が助産師とされた子の割合。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。医師が立ち会った場合は医師として数えるため、助産師が関わったお産の割合とは一致しない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411909",
    "cdCat02": "000000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "00120"
      ],
      "denominatorCodes": [
        "00100"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411909"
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
