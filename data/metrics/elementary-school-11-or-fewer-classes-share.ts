import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchool11OrFewerClassesShare: MetricConfig = {
  "key": "elementary-school-11-or-fewer-classes-share",
  "title": "11学級以下の小規模な公立小学校の割合",
  "description": "公立の小学校のうち、学級数が11以下（0学級を含む）の学校の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。国が標準とする12〜18学級を下回る規模にあたる。分校も1校と数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003268523",
    "cdCat02": "0000072",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "020",
        "030",
        "040",
        "050",
        "060",
        "070",
        "080",
        "090",
        "100",
        "110",
        "120",
        "130"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "学校基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003268523"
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
        "statsDataId": "0003179596",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003179596"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141598",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141598"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103450",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103450"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065476",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065476"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003016281",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000001000",
            "0000002000",
            "0000003000",
            "0000004000",
            "0000005000",
            "0000006000",
            "0000007000",
            "0000008000",
            "0000009000",
            "0000010000",
            "0000011000",
            "0000012000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003016281"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003046039",
        "cdTab": "0000000050",
        "cdCat02": "0000030",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003046039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017025",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0000001000",
            "0000002000",
            "0000003000",
            "0000004000",
            "0000005000",
            "0000006000",
            "0000007000",
            "0000008000",
            "0000009000",
            "0000010000",
            "0000011000",
            "0000012000"
          ],
          "denominatorCodes": [
            "0000000000"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003017550",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003017550"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020756",
        "cdCat03": "010",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020756"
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
        "statsDataId": "0003065476",
        "cdTab": "0000000050",
        "cdCat02": "0000072",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080",
            "090",
            "100",
            "110",
            "120",
            "130"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "学校基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065476"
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
    "from": 2006,
    "to": 2017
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
