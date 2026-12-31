import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignersArrivedFromAbroad5yShare: MetricConfig = {
  "key": "foreigners-arrived-from-abroad-5y-share",
  "title": "外国人のうち5年前は国外にいた人の割合",
  "description": "5歳以上の外国人の常住者のうち、5年前は国外に住んでいた人の割合。",
  "note": "10月1日現在の常住地と5年前の常住地を比べた不詳補完値（答えなかった人を総務省が補って集計した参考表）。5年の間に転出して戻った人は移動に数えない。5歳以上の外国人が対象。",
  "unit": "％",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0004069922",
    "cdCat01": "0",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "022"
      ],
      "denominatorCodes": [
        "01",
        "02"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004069922"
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
        "statsDataId": "0004033092",
        "cdCat01": "0",
        "cdCat03": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "022"
          ],
          "denominatorCodes": [
            "01",
            "02"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004033092"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
