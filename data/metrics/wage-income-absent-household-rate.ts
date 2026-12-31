import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wageIncomeAbsentHouseholdRate: MetricConfig = {
  "key": "wage-income-absent-household-rate",
  "title": "給料で暮らす人がいない世帯の割合",
  "description": "一般世帯のうち、世帯の中に賃金・給料の収入がある人がいない世帯の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。年金だけの高齢世帯や自営業の世帯などが含まれる。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008623",
    "cdTab": "003-2022",
    "cdCat02": "00",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008623"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222896",
        "cdTab": "003-2017",
        "cdCat02": "00",
        "cdCat03": "0",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222896"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086585",
        "cdTab": "006",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086585"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2017,
      2022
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
