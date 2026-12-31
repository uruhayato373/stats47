import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const registeredForeignersTechnicalInternStatus: MetricConfig = {
  "key": "registered-foreigners-technical-intern-status",
  "title": "在留資格が「技能実習」の外国人登録者数",
  "description": "外国人登録者のうち、在留資格が技能実習（1号と2号の合計）の人の数。",
  "note": "市区町村に外国人登録をしていた人を各年末の時点で数えた値。2012年以降の在留外国人の数とは対象が異なる。技能実習の在留資格は2010年にできた。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003147703",
    "cdCat03": "000",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "1230",
        "1240",
        "1250",
        "1260"
      ]
    },
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147703"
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
    "from": 2010,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
