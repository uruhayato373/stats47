import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolGraduateJobPlacementRateFemale: MetricConfig = {
  "key": "high-school-graduate-job-placement-rate-female",
  "title": "就職を希望した高校卒業者の就職率",
  "subtitle": "女子",
  "description": "高校を卒業した女子のうち、就職を希望した人に対する就職した人の割合。",
  "note": "各年の3月に卒業した人の、3月末現在の値。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363223",
    "cdCat01": "100",
    "cdCat02": "190",
    "cdCat03": "120",
    "displayName": "高等学校卒業（予定）者の就職（内定）状況に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363223"
  },
  "denominator": "none",
  "surveyId": "high-school-graduate-employment-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2019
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
