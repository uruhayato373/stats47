import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const neverMarriedRatioFemale5054: MetricConfig = {
  "key": "never-married-ratio-female-50-54",
  "title": "未婚者の割合",
  "subtitle": "女性 50〜54歳",
  "description": "50〜54歳の女性のうち、一度も結婚していない人の割合。",
  "note": "配偶関係が分からない人は分母から除く。生涯未婚率（50歳時未婚率）とは算出方法が違う。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066019",
    "cdCat02": "2",
    "cdCat04": "08",
    "cdCat01": "0",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066019"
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
        "statsDataId": "0003445236",
        "cdCat02": "2",
        "cdCat04": "08",
        "cdCat01": "0",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445236"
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
        "cdCat03": "1280",
        "cdCat01": "0000",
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
        "statsDataId": "0003038593",
        "cdCat02": "002",
        "cdCat03": "210",
        "cdCat01": "00710",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038593"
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
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "002",
        "cdCat04": "043",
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
        "statsDataId": "0000033946",
        "cdCat01": "00700",
        "cdCat03": "002",
        "cdCat04": "210",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat02",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033946"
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
