import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighSchoolClassOver35Share: MetricConfig = {
  "key": "junior-high-school-class-over-35-share",
  "title": "36人以上の学級が占める割合",
  "subtitle": "公立中学校",
  "description": "公立の中学校の学級のうち、1学級の生徒が36人以上の学級の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003180540",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0000000080",
        "0000000090",
        "0000000100",
        "0000000110",
        "0000000120",
        "0000000130",
        "0000000140"
      ],
      "denominatorCodes": [
        "0000000010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003180540"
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
        "statsDataId": "0003142121",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142121"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103986",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103986"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065524",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065524"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046101",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046101"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003059831",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003059831"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017981",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "080",
            "090",
            "100",
            "110",
            "120",
            "130",
            "140"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017981"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020990",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "080",
            "090",
            "100",
            "110",
            "120",
            "130",
            "140"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020990"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011,
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065524",
        "cdTab": "0000000100",
        "cdCat02": "02000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000080",
            "0000000090",
            "0000000100",
            "0000000110",
            "0000000120",
            "0000000130",
            "0000000140"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065524"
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
      2006,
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
