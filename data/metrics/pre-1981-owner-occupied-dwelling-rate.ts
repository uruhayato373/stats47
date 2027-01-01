import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pre1981OwnerOccupiedDwellingRate: MetricConfig = {
  "key": "pre-1981-owner-occupied-dwelling-rate",
  "title": "旧耐震基準の時期に建った持ち家の割合",
  "description": "持ち家のうち、1980年以前に建てられた住宅の割合。",
  "note": "1981年6月に建築基準が改められる前の時期の目安として、1980年以前に建った住宅を数える。建築の時期が分からない住宅は分母に含めない。住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021676",
    "cdCat02": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "01",
        "02"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "04",
        "05",
        "06",
        "07",
        "08"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021676"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355546",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "01",
            "02"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "04",
            "05",
            "06",
            "07",
            "08"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355546"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003100872",
        "cdCat04": "00001",
        "cdCat01": "00000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "00001",
            "00005",
            "00006",
            "00007"
          ],
          "denominatorCodes": [
            "00001",
            "00005",
            "00006",
            "00007",
            "00009",
            "00010",
            "00011",
            "00012",
            "00014",
            "00016"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003100872"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009917",
        "cdCat02": "01",
        "cdCat01": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "01",
            "02",
            "04",
            "06"
          ],
          "denominatorCodes": [
            "01",
            "02",
            "04",
            "06",
            "07",
            "08",
            "10",
            "12",
            "17"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009917"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081666",
        "cdCat01": "00700",
        "cdCat02": "001",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "002",
            "003",
            "004",
            "005"
          ],
          "denominatorCodes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081666"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080602",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat05": "002",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080602"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083314",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "001",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001",
            "002",
            "003",
            "004"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011",
            "012",
            "013"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083314"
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
      1993,
      1998,
      2003,
      2008,
      2013,
      2018,
      2023
    ]
  },
  "yearFormat": "calendar",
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
