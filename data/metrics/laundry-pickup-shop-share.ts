import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const laundryPickupShopShare: MetricConfig = {
  "key": "laundry-pickup-shop-share",
  "title": "クリーニング店のうち取次店の割合",
  "description": "クリーニング店のうち、洗濯をせず受け渡しだけを行う取次店の割合。",
  "note": "年度末の施設数。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066842",
    "cdCat01": "100",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "1190"
      ],
      "denominatorCodes": [
        "1030"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066842"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048188",
        "cdCat01": "100",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "1190"
          ],
          "denominatorCodes": [
            "1030"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048188"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027013",
        "cdCat01": "100",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "1190"
          ],
          "denominatorCodes": [
            "1030"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
