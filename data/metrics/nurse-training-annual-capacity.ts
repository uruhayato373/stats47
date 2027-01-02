import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurseTrainingAnnualCapacity: MetricConfig = {
  "key": "nurse-training-annual-capacity",
  "title": "看護師を養成する学校の学年定員",
  "description": "看護師の受験資格が得られる学校養成所（3年課程と定時制、高等学校専攻科の一貫校、大学、短期大学）の1学年当たりの定員の合計。",
  "note": "看護師等学校養成所の入学・卒業状況調査で、学校養成所がある都道府県で数える。2年課程（准看護師からの進学）は含まない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003355853",
    "cdTab": "120",
    "cdCat01": "100",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "120",
        "190",
        "200",
        "210"
      ]
    },
    "displayName": "看護師等学校養成所入学状況及び卒業生就業状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003355853"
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
      "years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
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
    "from": 2007,
    "to": 2026
  },
  "yearFormat": "fiscal",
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
