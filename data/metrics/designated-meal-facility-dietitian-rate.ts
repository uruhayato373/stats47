import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const designatedMealFacilityDietitianRate: MetricConfig = {
  "key": "designated-meal-facility-dietitian-rate",
  "title": "管理栄養士がいる特定給食施設の割合",
  "description": "特定給食施設のうち、管理栄養士がいる施設の割合。栄養士もいる施設を含む。",
  "note": "特定給食施設は、継続して 1 回 100 食以上または 1 日 250 食以上の食事を出す施設。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066817",
    "cdTab": "0790",
    "cdCat01": "110",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "110",
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066817"
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026986",
        "cdCat01": "110",
        "cdTab": "0790",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110",
            "120"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026986"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048161",
        "cdCat01": "110",
        "cdTab": "0790",
        "axisRatio": {
          "axis": "cat02",
          "denominatorCodes": [
            "100"
          ],
          "numeratorCodes": [
            "110",
            "120"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048161"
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
