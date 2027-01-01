import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolHiredTeacherGraduateSchoolRate: MetricConfig = {
  "key": "junior-high-school-hired-teacher-graduate-school-rate",
  "title": "中学校の採用教員に占める大学院修了者の割合",
  "description": "中学校で採用された教員のうち、大学院を修了した人の割合。",
  "note": "中学校の採用教員が対象（国立・公立・私立の合計）。調査が対象にした1年度間の採用。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259470",
    "cdCat01": "130",
    "cdCat03": "0110",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120",
        "160"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259470"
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
        "statsDataId": "0003086653",
        "cdCat06": "010",
        "cdCat07": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "030",
            "070"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086653"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019626",
        "cdCat01": "20",
        "cdCat03": "10",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "30",
            "70"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019626"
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
        "cdTab": "0000000140",
        "cdCat06": "010",
        "cdCat07": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "030",
            "070"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109306"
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
