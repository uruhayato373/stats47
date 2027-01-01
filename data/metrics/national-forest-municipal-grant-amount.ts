import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestMunicipalGrantAmount: MetricConfig = {
  "key": "national-forest-municipal-grant-amount",
  "title": "国有林野の所在市町村への交付金",
  "description": "国有林野には固定資産税がかからないため、その代わりに国が所在する市町村へ交付したお金の総額。",
  "note": "各年度の値。",
  "unit": "百万円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049045",
    "valueScale": 0.001,
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "国有林野事業統計書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049045"
  },
  "denominator": "none",
  "surveyId": "national-forest-statistics",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002117144",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002117144"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.001
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002067080",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002067080"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.001
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006256",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006256"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.001
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006216",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006216"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "valueScale": 0.001
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002011158",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "新潟県"
            ]
          }
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011158"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003365580",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "新潟県"
            ]
          }
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003365580"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003365793",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "新潟県"
            ]
          }
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003365793"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295756",
        "cdCat02": "005",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "新潟県"
            ]
          }
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295756"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
