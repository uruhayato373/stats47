import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const assistantNurseMatureEntrantShare: MetricConfig = {
  "key": "assistant-nurse-mature-entrant-share",
  "title": "准看護師養成所の入学者に占める25歳以上の割合",
  "description": "准看護師の学校養成所に入学した人のうち、25歳以上の人の割合。",
  "note": "看護師等学校養成所の入学・卒業状況調査で、学校養成所がある都道府県で数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003355895",
    "cdCat02": "100",
    "cdCat03": "170",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130",
        "140",
        "150",
        "160"
      ],
      "denominatorCodes": [
        "100",
        "110",
        "120",
        "130",
        "140",
        "150",
        "160"
      ]
    },
    "displayName": "看護師等学校養成所入学状況及び卒業生就業状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003355895"
  },
  "denominator": "none",
  "surveyId": "nursing-school-enrolment-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2018
  },
  "yearFormat": "fiscal",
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
