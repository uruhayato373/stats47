import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredForeignersHouseholdHeadShare: MetricConfig = {
  "key": "registered-foreigners-household-head-share",
  "title": "外国人登録者に占める世帯主の割合",
  "description": "外国人登録者のうち、世帯主である人の割合。",
  "note": "市区町村に外国人登録をしていた人を各年末の時点で数えた値。2012年以降の在留外国人の数とは対象が異なる。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003147183",
    "cdCat02": "000",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147183"
  },
  "denominator": "none",
  "surveyId": "foreign-residents-statistics",
  "seriesEnd": {
    "lastYear": 2011,
    "reason": "e-Stat の登録外国人統計は2011年までで、2012年からは在留外国人統計に変わった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2011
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
