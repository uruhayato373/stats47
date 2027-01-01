import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highSchoolOtherSpecializedCourseStudentShare: MetricConfig = {
  "key": "high-school-other-specialized-course-student-share",
  "title": "理数科・体育科などその他の専門学科で学ぶ高校生の割合",
  "description": "高等学校の本科の生徒のうち、理数・体育・音楽・美術・外国語などその他の専門教育の学科に在籍する生徒の割合。",
  "note": "全日制と定時制の本科の生徒が対象（国公私立）。通信制は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209542",
    "cdCat01": "0000010",
    "cdCat03": "010",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0000110"
      ],
      "denominatorCodes": [
        "0000010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209542"
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003104446",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00000240"
          ],
          "denominatorCodes": [
            "0000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003104446"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011,
        2012,
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065682",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00000240"
          ],
          "denominatorCodes": [
            "0000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065682"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003142258",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00000240"
          ],
          "denominatorCodes": [
            "0000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003142258"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003060063",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00000240"
          ],
          "denominatorCodes": [
            "0000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003060063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046824",
        "cdTab": "0000000030",
        "cdCat01": "010",
        "cdCat03": "0000010",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "00000240"
          ],
          "denominatorCodes": [
            "0000010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046824"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018472",
        "cdCat01": "110",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "710"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018472"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020828",
        "cdCat01": "110",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "710"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "school-basic-survey",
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
