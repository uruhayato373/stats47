import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const schoolNonattendanceAttended10DaysOrLessShare: MetricConfig = {
  "key": "school-nonattendance-attended-10-days-or-less-share",
  "title": "不登校の小・中学生のうち出席が10日以下の割合",
  "description": "不登校の小・中学生のうち、90日以上欠席し、出席した日が10日以下の人の割合。",
  "note": "国立・公立・私立の学校の値。学校からの報告に基づくため、把握の仕方の違いが県の差に出ることがある。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003408987",
    "cdTab": "100",
    "cdCat02": "110",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "160"
      ],
      "denominatorCodes": [
        "140"
      ]
    },
    "displayName": "児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003408987"
  },
  "denominator": "none",
  "surveyId": "student-guidance-issues-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
