import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestProtectionForestArea: MetricConfig = {
  "key": "national-forest-protection-forest-area",
  "title": "国有林にある保安林の面積",
  "description": "国有林野のうち、水源のかん養や土砂の流出防備などの目的で保安林に指定されている森林の面積です。",
  "note": "各年の4月1日時点の値です。表では、2つ以上の目的を兼ねる「兼種保安林」の面積が別の行に分かれていて、その行は足していません。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049036",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "国有林野事業統計書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049036"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002117095",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002117095"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002067071",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002067071"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006247",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006207",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006207"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024201",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024201"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024075",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024075"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024061",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024061"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024044",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024044"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004024040",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "国有林野事業統計書",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004024040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "national-forest-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "ha/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
