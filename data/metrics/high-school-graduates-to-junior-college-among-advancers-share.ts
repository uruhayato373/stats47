import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolGraduatesToJuniorCollegeAmongAdvancersShare: MetricConfig = {
  "key": "high-school-graduates-to-junior-college-among-advancers-share",
  "title": "高校からの進学先に短大を選ぶ人の割合",
  "description": "高等学校を卒業して大学や短期大学などに進学した人のうち、短期大学（本科）に進んだ人の割合。",
  "note": "値は学校のある都道府県のもの。その年の3月に卒業した人について、5月1日現在で調べた。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003190180",
    "cdCat03": "0000000010",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "0000002000"
      ],
      "denominatorCodes": [
        "0000000000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003190180"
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
        "statsDataId": "0003142891",
        "cdCat03": "0000000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000002000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142891"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105700",
        "cdCat03": "0000000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000002000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105700"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066047",
        "cdCat03": "0000000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000002000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047706",
        "cdCat03": "0000000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "01900"
          ],
          "denominatorCodes": [
            "00100"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047706"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003023774",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "080"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003023774"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066047",
        "cdTab": "0000000510",
        "cdCat01": "00011",
        "cdCat03": "0000000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0000002000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022703",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "140"
          ],
          "denominatorCodes": [
            "080"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022703"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
    "years": [
      2007,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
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
