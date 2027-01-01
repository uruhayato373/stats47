import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdWithChildrenUnder18Ratio: MetricConfig = {
  "key": "household-with-children-under-18-ratio",
  "title": "子供(18歳未満)がいる世帯の割合",
  "description": "一般世帯のうち、18歳未満の世帯員がいる世帯が占める割合。",
  "note": "一般世帯が対象で、寮や病院などの施設等の世帯は含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066058",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066058"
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
        "statsDataId": "0003445284",
        "cdCat01": "0",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "4"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445284"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149340",
        "cdCat01": "00710",
        "cdCat02": "0000",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "844"
          ],
          "denominatorCodes": [
            "6"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038598",
        "cdCat01": "00710",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "840"
          ],
          "denominatorCodes": [
            "6"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038598"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032037",
        "cdCat01": "0010",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "840"
          ],
          "denominatorCodes": [
            "6"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032037"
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
