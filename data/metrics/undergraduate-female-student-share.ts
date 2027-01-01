import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const undergraduateFemaleStudentShare: MetricConfig = {
  "key": "undergraduate-female-student-share",
  "title": "大学の学部生に占める女性の割合",
  "description": "大学の学部（国公私立）の学生のうち女性の割合。",
  "note": "大学・学部の所在地で数える。大学が集まる県ほど大きくなり、県の人の進学率とは別の数字。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003191642",
    "cdCat04": "00000",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "0000000030"
      ],
      "denominatorCodes": [
        "0000000010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003191642"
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
        "statsDataId": "0003143136",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003143136"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105964",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105964"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003066281",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066281"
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
        "statsDataId": "0003066281",
        "cdTab": "0000000570",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066281"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003023860",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "490"
          ],
          "denominatorCodes": [
            "470"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003023860"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010735",
        "cdCat02": "00000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000000030"
          ],
          "denominatorCodes": [
            "0000000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010735"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003005410",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "01200"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003005410"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022922",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "490"
          ],
          "denominatorCodes": [
            "470"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022922"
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
    "from": 2007,
    "to": 2016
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
