import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriedCoupleWith3plusChildrenRatio: MetricConfig = {
  "key": "married-couple-with-3plus-children-ratio",
  "title": "子供が3人以上いる夫婦世帯の割合",
  "description": "夫婦のいる一般世帯のうち、同じ世帯に子供が3人以上いる世帯の割合。",
  "note": "同居している子供を年齢に関係なく数える。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065909",
    "cdCat02": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "23",
        "24"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065909"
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
        "statsDataId": "0003445116",
        "cdCat02": "0",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "23",
            "24"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445116"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003193440",
        "cdTab": "630",
        "cdCat03": "0000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1230",
            "1720"
          ],
          "denominatorCodes": [
            "0000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193440"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
