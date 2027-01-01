import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soloSelfEmployedRatio: MetricConfig = {
  "key": "solo-self-employed-ratio",
  "title": "一人で事業をする自営業主の割合",
  "subtitle": "就業者に占める割合",
  "description": "就業者のうち、人を雇わずに事業をする自営業主（雇人のない業主）が占める割合。",
  "note": "住んでいる県で数える。家庭内職者は含まない。従業上の地位が不詳の人は分母に含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450639",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "4"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450639"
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
        "statsDataId": "0003174863",
        "cdCat05": "0000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0090"
          ],
          "denominatorCodes": [
            "0010",
            "0070",
            "0080",
            "0090",
            "0130",
            "0140"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174863"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052124",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "009"
          ],
          "denominatorCodes": [
            "001",
            "007",
            "008",
            "009",
            "013",
            "014"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052124"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033949",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "515",
        "cdCat06": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "001",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033949"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033146",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat06": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "001",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033146"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032379",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006"
          ],
          "numeratorCodes": [
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032379"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
