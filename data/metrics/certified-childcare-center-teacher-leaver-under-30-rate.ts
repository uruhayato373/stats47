import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedChildcareCenterTeacherLeaverUnder30Rate: MetricConfig = {
  "key": "certified-childcare-center-teacher-leaver-under-30-rate",
  "title": "こども園の離職教員に占める30歳未満の割合",
  "description": "こども園を離職した本務教員のうち、30歳未満の人の割合。",
  "note": "こども園の離職者が対象（国立・公立・私立の合計）。定年などすべての理由の離職が分母。調査が対象にした1年度間の離職。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259474",
    "cdCat01": "110",
    "cdCat02": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "0290",
        "0360"
      ],
      "denominatorCodes": [
        "0110"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259474"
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
