import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const neverMarriedRatioFemale15Plus: MetricConfig = {
  "key": "never-married-ratio-female-15-plus",
  "title": "未婚者の割合",
  "subtitle": "女性 15歳以上",
  "description": "15歳以上の女性のうち、一度も結婚していない人の割合。",
  "note": "15歳以上の人口が対象で、配偶関係が分からない人は分母から除く。若い人の多い県で高くなりやすい。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066018",
    "cdCat02": "2",
    "cdCat01": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066018"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445234",
        "cdCat02": "2",
        "cdCat01": "0",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445234"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003148541",
        "cdCat02": "0020",
        "cdCat01": "0000",
        "cdCat03": "0000",
        "cdCat05": "00710",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "0010"
          ],
          "denominatorCodes": [
            "0010",
            "0020",
            "0040",
            "0050"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003148541"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038592",
        "cdCat02": "002",
        "cdCat01": "00710",
        "cdCat03": "000",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038592"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032970",
        "cdCat03": "002",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032970"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032112",
        "cdCat03": "002",
        "cdCat02": "000",
        "cdCat04": "515",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032112"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031309",
        "cdCat03": "002",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "515",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031309"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030452",
        "cdCat02": "002",
        "cdCat01": "00700",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030452"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000030130",
        "cdCat02": "002",
        "cdCat01": "00700",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030130"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407047",
        "cdTab": "320",
        "cdCat02": "120",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "110",
            "120",
            "130",
            "140"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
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
      2020,
      2025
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
