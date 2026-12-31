import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const internationalDivorceRate: MetricConfig = {
  "key": "international-divorce-rate",
  "title": "国際離婚の割合",
  "description": "離婚した夫婦のうち、夫か妻の一方が外国人だった夫婦の割合。",
  "note": "日本における日本人の離婚届を、夫の住所がある都道府県で数える。夫と妻の両方が外国人の離婚は含まない。",
  "unit": "％",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411872",
    "cdTab": "10350",
    "cdCat01": "00120",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411872"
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
