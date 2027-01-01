import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolGraduatesFamilyBusinessEmploymentShare: MetricConfig = {
  "key": "high-school-graduates-family-business-employment-share",
  "title": "高卒で就職した人のうち家業や自営業に就く割合",
  "description": "高等学校を卒業して就職した人のうち、自分の家の仕事や自営業に就いた人の割合。",
  "note": "値は学校のある都道府県のもの。その年の3月に卒業した人について、5月1日現在で調べた。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003190520",
    "cdCat01": "0000000010",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000087000"
      ],
      "denominatorCodes": [
        "0000023000"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003190520"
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
        "statsDataId": "0003142961",
        "cdCat01": "0000000010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000087000"
          ],
          "denominatorCodes": [
            "0000023000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142961"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105853",
        "cdCat01": "0000000010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000087000"
          ],
          "denominatorCodes": [
            "0000023000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105853"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066058",
        "cdCat01": "0000000010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000087000"
          ],
          "denominatorCodes": [
            "0000023000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066058"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047550",
        "cdCat01": "0000000010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000087000"
          ],
          "denominatorCodes": [
            "0000023000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047550"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022714",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "650"
          ],
          "denominatorCodes": [
            "220"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022714"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003023785",
        "cdCat01": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "650"
          ],
          "denominatorCodes": [
            "220"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003023785"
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
        "statsDataId": "0003066058",
        "cdTab": "0000000540",
        "cdCat01": "0000000010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000087000"
          ],
          "denominatorCodes": [
            "0000023000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066058"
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
