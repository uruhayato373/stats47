import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredForeignPopulationOtherNationality: MetricConfig = {
  "key": "registered-foreign-population-other-nationality",
  "title": "外国人登録人口",
  "subtitle": "その他の国籍",
  "description": "各年末の外国人登録者のうち、国籍（出身地）が中国、韓国・朝鮮、フィリピン、ブラジル、ペルー、米国のどれでもない人の数。",
  "note": "値があるのは市と区だけで、町と村の値は無い。市区町村に外国人登録をしていた人を数えた値で、2012年以降の在留外国人の数とは対象が異なる。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003147223",
    "cdTab": "101",
    "cdCat01": "960",
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147223"
  },
  "surveyId": "foreign-residents-statistics",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
      2009,
      2010,
      2011
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
