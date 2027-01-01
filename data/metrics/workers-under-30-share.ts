import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workersUnder30Share: MetricConfig = {
  "key": "workers-under-30-share",
  "title": "働く人に占める30歳未満の割合",
  "description": "ふだん仕事をしている人のうち、15〜29歳の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。アルバイトをする学生も含む。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008452",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "01",
        "02",
        "03"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008452"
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
        "statsDataId": "0003222787",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "01",
            "02",
            "03"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222787"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086449",
        "cdTab": "021",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "200",
            "201",
            "202"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086449"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004496",
        "cdTab": "001",
        "cdCat01": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "200",
            "201",
            "202"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004496"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1992
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000140613",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "203",
            "204",
            "205"
          ],
          "denominatorCodes": [
            "515"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000140613"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141102",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "203",
            "204",
            "205"
          ],
          "denominatorCodes": [
            "515"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141102"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000141697",
        "cdCat02": "001",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "203",
            "204",
            "205"
          ],
          "denominatorCodes": [
            "515"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000141697"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1992,
      1997,
      2002,
      2007,
      2012,
      2017,
      2022
    ]
  },
  "yearFormat": "calendar",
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
