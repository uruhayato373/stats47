import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurse3yearMaleEntrantShare: MetricConfig = {
  "key": "nurse-3year-male-entrant-share",
  "title": "看護師（3年課程）養成所の入学者に占める男性の割合",
  "description": "看護師（3年課程）養成所に入学した人のうち、男性の割合。",
  "note": "看護師等学校養成所の入学・卒業状況調査で、学校養成所がある都道府県で数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003355862",
    "cdTab": "160",
    "cdCat02": "120",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "110"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "看護師等学校養成所入学状況及び卒業生就業状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003355862"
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
