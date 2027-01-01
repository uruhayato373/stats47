import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specializedSchoolFemaleStudentShare: MetricConfig = {
  "key": "specialized-school-female-student-share",
  "title": "専修学校の生徒に占める女性の割合",
  "description": "専修学校（国公私立）の生徒のうち女性の割合。",
  "note": "学校のある都道府県に数える。置かれている分野の構成の影響が大きい。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003185461",
    "cdCat01": "00000100",
    "cdCat04": "00000",
    "cdCat05": "0000000010",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003185461"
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
        "statsDataId": "0003142807",
        "cdCat01": "00000100",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142807"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090399",
        "cdCat01": "00000100",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090399"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003047223",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003047223"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003059592",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003059592"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020976",
        "cdCat01": "010",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "030"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020976"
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
        "statsDataId": "0003066083",
        "cdTab": "0000000030",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003066083"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003011368",
        "cdCat02": "00000",
        "cdCat03": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003011368"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018782",
        "cdCat01": "010",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "030"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018782"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105429",
        "cdTab": "0000000030",
        "cdCat01": "00000100",
        "cdCat04": "00000",
        "cdCat05": "0000000010",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105429"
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
    "from": 2006,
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
