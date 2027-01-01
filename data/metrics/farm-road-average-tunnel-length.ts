import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmRoadAverageTunnelLength: MetricConfig = {
  "key": "farm-road-average-tunnel-length",
  "title": "農道トンネル1本の平均の長さ",
  "description": "農道にあるトンネル1本当たりの長さ。",
  "note": "毎回8月1日現在。幅1.8m以上の農道が対象。",
  "unit": "m",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047521",
    "cdCat02": "1006",
    "cdCat03": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農道整備状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047521"
  },
  "denominator": "none",
  "surveyId": "farm-road-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002062623",
        "cdCat02": "1006",
        "cdCat03": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002062623"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002110995",
        "cdCat02": "1006",
        "cdCat03": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002110995"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334481",
        "cdCat01": "006",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334481"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003205900",
        "cdCat01": "006",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003205900"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334480",
        "cdCat01": "006",
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334480"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874085",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874085"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874154",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農道整備状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874154"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2017,
      2018,
      2019,
      2020,
      2022,
      2023,
      2024
    ]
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
    "isCalculated": false
  },
  "isActive": true
};
