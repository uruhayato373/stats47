import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurse2yearGraduateLocalEmploymentRate: MetricConfig = {
  "key": "nurse-2year-graduate-local-employment-rate",
  "title": "看護師卒業生の県内就業率",
  "subtitle": "2年課程",
  "description": "看護師2年課程を卒業して看護師として就業した人のうち、学校養成所と同じ都道府県で就業した人の割合。2年課程は、准看護師が看護師になるための課程。",
  "note": "看護師等学校養成所の入学・卒業状況調査で、学校養成所がある都道府県で数える。卒業した年度の4月の状況。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003405623",
    "cdCat02": "140",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "340"
      ],
      "denominatorCodes": [
        "150"
      ]
    },
    "displayName": "看護師等学校養成所入学状況及び卒業生就業状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003405623"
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
