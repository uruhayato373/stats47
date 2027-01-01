import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolTeacherLeaverUnder30Rate: MetricConfig = {
  "key": "junior-high-school-teacher-leaver-under-30-rate",
  "title": "中学校の離職教員に占める30歳未満の割合",
  "description": "中学校を離職した本務教員のうち、30歳未満の人の割合。",
  "note": "中学校の離職者が対象（国立・公立・私立の合計）。定年などすべての理由の離職が分母。調査が対象にした1年度間の離職。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259474",
    "cdCat01": "130",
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
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086654",
        "cdCat03": "010",
        "cdCat04": "370",
        "cdCat07": "00000300",
        "axisRatio": {
          "axis": "cat06",
          "numeratorCodes": [
            "070",
            "080"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086654"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018284",
        "cdCat01": "20",
        "cdCat02": "10",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "20",
            "30"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018284"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003109307",
        "cdCat03": "010",
        "cdCat04": "370",
        "cdCat07": "00000300",
        "cdTab": "0000000140",
        "axisRatio": {
          "axis": "cat06",
          "denominatorCodes": [
            "010"
          ],
          "numeratorCodes": [
            "070",
            "080"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109307"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2009,
      2013,
      2016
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
