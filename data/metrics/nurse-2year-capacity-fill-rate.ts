import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurse2yearCapacityFillRate: MetricConfig = {
  "key": "nurse-2year-capacity-fill-rate",
  "title": "看護師養成所の定員充足率",
  "subtitle": "2年課程",
  "description": "看護師（2年課程）養成所の学年定員に対する入学者数の割合。2年課程は、准看護師が看護師になるための課程。",
  "note": "看護師等学校養成所の入学・卒業状況調査で、学校養成所がある都道府県で数える。100％を超えるのは定員より多く入学したことを示す。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003355868",
    "cdCat01": "100",
    "cdCat02": "140",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "160"
      ],
      "denominatorCodes": [
        "120"
      ]
    },
    "displayName": "看護師等学校養成所入学状況及び卒業生就業状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003355868"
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
