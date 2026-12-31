import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighOwnKitchenLunchSchoolShare: MetricConfig = {
  "key": "junior-high-own-kitchen-lunch-school-share",
  "title": "自校の調理場で給食を作る中学校の割合",
  "description": "公立中学校で給食を実施する学校のうち、単独調理場方式（自校や親子方式）の学校の割合。",
  "note": "公立の学校の値で、各年度の5月1日現在。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348326",
    "cdCat01": "140",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "220"
      ],
      "denominatorCodes": [
        "220",
        "230",
        "240"
      ]
    },
    "displayName": "学校給食実施状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348326"
  },
  "denominator": "none",
  "surveyId": "school-lunch-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2018
    ]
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
