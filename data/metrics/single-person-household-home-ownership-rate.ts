import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singlePersonHouseholdHomeOwnershipRate: MetricConfig = {
  "key": "single-person-household-home-ownership-rate",
  "title": "一人暮らし世帯の持ち家率",
  "description": "住宅に住む単独世帯のうち、持ち家に住む世帯の割合。",
  "note": "住宅に住む一般世帯が対象で、寮や病院などに住む人は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065959",
    "cdCat02": "3",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "111"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065959"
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
        "statsDataId": "0003445169",
        "cdCat02": "3",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "111"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445169"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003153281",
        "cdTab": "6",
        "cdCat01": "0310",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0060"
          ],
          "denominatorCodes": [
            "0010"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003153281"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038618",
        "cdTab": "6",
        "cdCat01": "0320",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "004"
          ],
          "denominatorCodes": [
            "013"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038618"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000031462",
        "cdCat01": "00700",
        "cdCat05": "001",
        "cdCat02": "019",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031462"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000032286",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat06": "001",
        "cdCat02": "019",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032286"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033017",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat06": "001",
        "cdCat02": "019",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033017"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033855",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat06": "001",
        "cdCat02": "019",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033855"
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
