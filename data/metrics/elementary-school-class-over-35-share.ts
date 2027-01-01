import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementarySchoolClassOver35Share: MetricConfig = {
  "key": "elementary-school-class-over-35-share",
  "title": "36人以上の学級が占める割合",
  "subtitle": "公立小学校",
  "description": "公立の小学校の学級のうち、1学級の児童が36人以上の学級の割合。",
  "note": "公立学校だけの値で、国立と私立は含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003268532",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003268532"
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
        "statsDataId": "0003179902",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003179902"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003141654",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003141654"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103438",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103438"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003065483",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065483"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003020763",
        "axisRatio": {
          "axis": "cat01",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003020763"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003018007",
        "axisRatio": {
          "axis": "cat01",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003018007"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061545",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061545"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061516",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061516"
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
        "statsDataId": "0003065483",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003065483"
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
