import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const extensionOrLayoutChangeRenovationRate: MetricConfig = {
  "key": "extension-or-layout-change-renovation-rate",
  "title": "増築や間取り変更をした持ち家の割合",
  "description": "持ち家のうち、直近およそ5年の間に増築や間取りの変更をした住宅の割合。",
  "note": "調査の年の5年ほど前から調査の時点までに行った工事を数える。1軒で複数の工事をした場合はそれぞれに数える。住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025509",
    "cdCat01": "0",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025509"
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
        "statsDataId": "0003407752",
        "cdCat01": "0",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "101"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407752"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103867",
        "cdCat02": "00000",
        "cdCat05": "00000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "00002"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103867"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003010159",
        "cdCat01": "00",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "02"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003010159"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
      2018,
      2023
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
