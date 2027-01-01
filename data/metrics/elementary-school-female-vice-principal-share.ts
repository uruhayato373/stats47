import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolFemaleVicePrincipalShare: MetricConfig = {
  "key": "elementary-school-female-vice-principal-share",
  "title": "小学校の女性の副校長・教頭の割合",
  "description": "小学校（国公私立）の副校長と教頭のうち女性の割合。",
  "note": "学校基本調査は毎年5月1日現在の全数調査。本務の教員だけを数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003269082",
    "cdCat03": "00000",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0000000018",
        "0000000021"
      ],
      "denominatorCodes": [
        "0000000017",
        "0000000018",
        "0000000020",
        "0000000021"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003269082"
  },
  "denominator": "none",
  "surveyId": "school-basic-survey",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003180080",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003180080"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141753",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141753"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065495",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065495"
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
        "statsDataId": "0003065495",
        "cdTab": "0000000190",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065495"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061527",
        "cdTab": "0000000200",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061527"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020774",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "090",
            "120"
          ],
          "denominatorCodes": [
            "080",
            "090",
            "110",
            "120"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020774"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018018",
        "cdCat02": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "090",
            "120"
          ],
          "denominatorCodes": [
            "080",
            "090",
            "110",
            "120"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018018"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103457",
        "cdTab": "0000000130",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000018",
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000017",
            "0000000018",
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103457"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003045979",
        "cdTab": "0000000200",
        "cdCat03": "00000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000000021"
          ],
          "denominatorCodes": [
            "0000000020",
            "0000000021"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003045979"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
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
      2016,
      2017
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
