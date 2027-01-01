import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolNewGraduateHireOtherPrefectureRate: MetricConfig = {
  "key": "junior-high-school-new-graduate-hire-other-prefecture-rate",
  "title": "中学校の新卒採用教員に占める県外の学校出身の割合",
  "description": "中学校で新規学卒で採用された教員のうち、他の都道府県にある大学などを出た人の割合。",
  "note": "中学校の新卒採用者が対象（国立・公立・私立の合計）。調査が対象にした1年度間の採用。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259471",
    "cdCat01": "130",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "190",
        "200",
        "210"
      ],
      "denominatorCodes": [
        "150"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259471"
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
        "statsDataId": "0003086676",
        "cdCat06": "370",
        "cdCat07": "00000300",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "60",
            "70",
            "80"
          ],
          "denominatorCodes": [
            "20"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086676"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019627",
        "cdCat01": "20",
        "cdCat03": "10",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "60",
            "70",
            "80"
          ],
          "denominatorCodes": [
            "20"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019627"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003109325",
        "cdCat06": "370",
        "cdCat07": "00000300",
        "cdTab": "0000000140",
        "axisRatio": {
          "axis": "cat03",
          "denominatorCodes": [
            "20"
          ],
          "numeratorCodes": [
            "60",
            "70",
            "80"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003109325"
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
