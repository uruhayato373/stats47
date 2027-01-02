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
    "lastYear": 2026,
    "reason": "e-Stat にある県別の値は、表計算ファイルも含めて2026年度が最後"
  },
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [2007, 2008, 2009, 2010, 2011, 2013, 2014, 2015, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "厚生労働省「看護師等学校養成所入学状況及び卒業生就業状況調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00450141",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2007, 2008, 2009, 2010, 2011, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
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
