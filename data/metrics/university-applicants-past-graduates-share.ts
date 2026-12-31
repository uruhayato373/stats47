import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const universityApplicantsPastGraduatesShare: MetricConfig = {
  "key": "university-applicants-past-graduates-share",
  "title": "大学・短大の志願者に占める浪人の割合",
  "description": "大学（学部）と短期大学（本科）への入学志願者のうち、前の年より前に高校を卒業した人（浪人）の割合。",
  "note": "値は出身高校のある都道府県のもの。1人が複数の大学に出願しても1人と数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003190541",
    "cdCat01": "002",
    "cdCat03": "0000000000",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "0000024000",
        "0000025000"
      ],
      "denominatorCodes": [
        "0000000000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003190541"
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
        "statsDataId": "0003142995",
        "cdCat01": "002",
        "cdCat03": "0000000000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000024000",
            "0000025000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142995"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105771",
        "cdCat01": "002",
        "cdCat03": "0000000000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000024000",
            "0000025000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105771"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066052",
        "cdCat01": "002",
        "cdCat03": "0000000000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000024000",
            "0000025000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066052"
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
    "from": 2013,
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
