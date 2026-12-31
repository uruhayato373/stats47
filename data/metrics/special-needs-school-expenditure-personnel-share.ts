import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialNeedsSchoolExpenditurePersonnelShare: MetricConfig = {
  "key": "special-needs-school-expenditure-personnel-share",
  "title": "公立特別支援学校の費用に占める人件費の割合",
  "description": "公立特別支援学校の学校教育費のうち、教職員の給与や退職手当などの人件費の割合。",
  "note": "金額は調査の前の会計年度の支出。建設工事があった年は低くなる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363675",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "00001300"
      ],
      "denominatorCodes": [
        "00001100"
      ]
    },
    "displayName": "地方教育費調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363675"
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
