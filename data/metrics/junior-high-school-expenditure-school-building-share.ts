import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolExpenditureSchoolBuildingShare: MetricConfig = {
  "key": "junior-high-school-expenditure-school-building-share",
  "title": "公立中学校の費用に占める校舎などの建築費の割合",
  "description": "公立中学校の学校教育費のうち、建物を建てる建築費の割合。",
  "note": "金額は調査の前の会計年度の支出。大きな工事がある年は高くなる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363671",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00004200"
      ],
      "denominatorCodes": [
        "00002300"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363671"
  },
  "denominator": "none",
  "surveyId": "local-education-expense-survey",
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
