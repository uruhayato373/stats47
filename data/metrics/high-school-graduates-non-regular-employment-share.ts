import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolGraduatesNonRegularEmploymentShare: MetricConfig = {
  "key": "high-school-graduates-non-regular-employment-share",
  "title": "高校卒業後に正社員でない形で就職する人の割合",
  "description": "高等学校を卒業して就職した人のうち、正規の職員・従業員でない人の割合。",
  "note": "値は学校のある都道府県のもの。その年の3月に卒業した人について、5月1日現在で調べた。全日制と定時制の卒業者（国公私立）が対象。分母は就職者（進学しながら働く人は含まない）。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003190021",
    "cdCat01": "002",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "770"
      ],
      "denominatorCodes": [
        "760",
        "770"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003190021"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142889",
        "cdCat01": "002",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "770"
          ],
          "denominatorCodes": [
            "760",
            "770"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142889"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2016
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
