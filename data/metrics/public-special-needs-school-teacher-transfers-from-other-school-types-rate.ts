import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicSpecialNeedsSchoolTeacherTransfersFromOtherSchoolTypesRate: MetricConfig = {
  "key": "public-special-needs-school-teacher-transfers-from-other-school-types-rate",
  "title": "公立特別支援学校への転入教員に占める別の種類の学校から来た人の割合",
  "description": "他の学校から公立特別支援学校へ転入した本務教員のうち、県内の別の種類の学校から来た人の割合。",
  "note": "公立特別支援学校の本務教員が対象。調査が対象にした1年度間の異動の数。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259762",
    "cdCat02": "140",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "学校教員統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259762"
  },
  "denominator": "none",
  "surveyId": "school-teachers-survey",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003108730",
        "cdCat01": "00000900",
        "cdCat02": "30",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "30"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003108730"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066581",
        "cdCat01": "00000900",
        "cdCat02": "30",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "30"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066581"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003019950",
        "cdCat01": "10",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "30"
          ],
          "denominatorCodes": [
            "10"
          ]
        },
        "displayName": "学校教員統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003019950"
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
