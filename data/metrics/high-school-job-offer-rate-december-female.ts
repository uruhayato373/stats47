import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolJobOfferRateDecemberFemale: MetricConfig = {
  "key": "high-school-job-offer-rate-december-female",
  "title": "高校生の12月末の就職内定率",
  "subtitle": "女子",
  "description": "就職を希望する高校3年生の女子のうち、12月末までに内定した人の割合。",
  "note": "各年の12月末現在で、翌年3月に卒業する予定の生徒の値。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363222",
    "cdCat01": "100",
    "cdCat02": "180",
    "cdCat03": "120",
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
