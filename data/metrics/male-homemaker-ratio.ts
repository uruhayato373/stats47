import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maleHomemakerRatio: MetricConfig = {
  "key": "male-homemaker-ratio",
  "title": "家事に専念する男性の割合",
  "subtitle": "15歳以上の男性に占める割合",
  "description": "15歳以上の男性のうち、仕事をせず主に家事をしている人（非労働力人口の家事）が占める割合。",
  "note": "住んでいる県で数える。労働力状態が不詳の人は分母に含まない。調査の週の状態で分ける。退職後の高齢者も含むため、年齢構成の影響を受ける。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450558",
    "cdCat01": "1",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "21"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450558"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003174584",
        "cdCat01": "00710",
        "cdCat03": "0000",
        "cdCat04": "0010",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0140"
          ],
          "denominatorCodes": [
            "0010",
            "0130"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174584"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052121",
        "cdCat01": "00710",
        "cdCat03": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "014"
          ],
          "denominatorCodes": [
            "001",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052121"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033946",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "001",
        "cdCat04": "515",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "014"
          ],
          "denominatorCodes": [
            "001",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033946"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033134",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "001",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat06",
          "numeratorCodes": [
            "014"
          ],
          "denominatorCodes": [
            "001",
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033134"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032342",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032342"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031518",
        "cdCat01": "001",
        "cdCat02": "515",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031518"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030575",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030575"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030011",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030011"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020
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
