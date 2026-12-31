import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolOtherSpecializedCourseStudentShare: MetricConfig = {
  "key": "high-school-other-specialized-course-student-share",
  "title": "理数科・体育科などその他の専門学科で学ぶ高校生の割合",
  "description": "高等学校の本科の生徒のうち、理数・体育・音楽・美術・外国語などその他の専門教育の学科に在籍する生徒の割合。",
  "note": "全日制と定時制の本科の生徒が対象（国公私立）。通信制は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209542",
    "cdCat01": "0000010",
    "cdCat03": "010",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0000110"
      ],
      "denominatorCodes": [
        "0000010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209542"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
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
