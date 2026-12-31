import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedChildcareCenterHiredTeacherFormerTemporaryTeacherRate: MetricConfig = {
  "key": "certified-childcare-center-hired-teacher-former-temporary-teacher-rate",
  "title": "こども園の採用教員に占める元非常勤講師などの割合",
  "description": "こども園で採用された教員のうち、採用前が臨時的任用や非常勤の講師だった人の割合。",
  "note": "こども園の採用教員が対象（国立・公立・私立の合計）。調査が対象にした1年度間の採用。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259471",
    "cdCat01": "110",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "310"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259471"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2016
  },
  "yearFormat": "fiscal",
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
