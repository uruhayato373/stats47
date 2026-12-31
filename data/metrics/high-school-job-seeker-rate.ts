import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolJobSeekerRate: MetricConfig = {
  "key": "high-school-job-seeker-rate",
  "title": "高校卒業予定者のうち就職を希望する人の割合",
  "description": "高校の卒業予定者のうち、就職を希望する人の割合（12月末現在）。",
  "note": "各年の12月末現在で、翌年3月に卒業する予定の生徒の値。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363222",
    "cdCat01": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "高等学校卒業（予定）者の就職（内定）状況に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363222"
  },
  "denominator": "none",
  "surveyId": "high-school-graduate-employment-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
