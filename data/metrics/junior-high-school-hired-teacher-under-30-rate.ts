import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolHiredTeacherUnder30Rate: MetricConfig = {
  "key": "junior-high-school-hired-teacher-under-30-rate",
  "title": "中学校の採用教員に占める30歳未満の割合",
  "description": "中学校で採用された教員のうち、30歳未満の人の割合。",
  "note": "中学校の採用教員が対象（国立・公立・私立の合計）。調査が対象にした1年度間の採用。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259469",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259469"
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
        "statsDataId": "0003086696",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086696"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019623",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019623"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003109306",
        "cdCat07": "00000300",
        "cdTab": "0000000140",
        "cdCat03": "010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109306"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
