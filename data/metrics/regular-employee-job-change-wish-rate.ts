import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regularEmployeeJobChangeWishRate: MetricConfig = {
  "key": "regular-employee-job-change-wish-rate",
  "title": "転職したい正社員の割合",
  "description": "正規の職員・従業員のうち、別の仕事に変わりたいと考えている人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008492",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "00",
    "cdCat04": "221",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008492"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222815",
        "cdTab": "001-2017",
        "cdCat04": "11",
        "cdCat01": "0",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222815"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086514",
        "cdTab": "021",
        "cdCat01": "014",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "017"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086514"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004520",
        "cdCat04": "009",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdTab": "001",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004520"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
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
