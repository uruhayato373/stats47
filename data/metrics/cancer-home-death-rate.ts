import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cancerHomeDeathRate: MetricConfig = {
  "key": "cancer-home-death-rate",
  "title": "がんで自宅で亡くなった人の割合",
  "description": "がん (悪性新生物) で亡くなった人のうち、自宅で亡くなった人の割合。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。自宅にはサービス付き高齢者向け住宅などが含まれ、老人ホームは含まない。2017年に死因の分類の基準が変わったため、2016年以前の値は載せていない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003412000",
    "cdCat02": "00100",
    "cdCat03": "00100",
    "cdCat04": "021002017",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "002100"
      ],
      "denominatorCodes": [
        "000000"
      ]
    },
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412000"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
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
