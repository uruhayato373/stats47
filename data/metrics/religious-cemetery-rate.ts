import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const religiousCemeteryRate: MetricConfig = {
  "key": "religious-cemetery-rate",
  "title": "寺院など宗教法人の墓地の割合",
  "description": "墓地の区域の数のうち、経営主体が宗教法人のものの割合。",
  "note": "面積や区画数ではなく、墓地の区域の数で計算した割合。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066832",
    "cdTab": "0920",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066832"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027002",
        "cdTab": "0920",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048177",
        "cdTab": "0920",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "130"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048177"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "health-admin-report",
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
  "isActive": true,
};
