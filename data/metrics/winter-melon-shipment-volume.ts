import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const winterMelonShipmentVolume: MetricConfig = {
  "key": "winter-melon-shipment-volume",
  "title": "とうがんの出荷量",
  "description": "地域特産野菜生産状況調査で、1年間に出荷されたとうがんの重さ。",
  "note": "主な野菜を調べる作物統計調査とは別の、2年ごとの調査の値。作っていない県と、値が公表されない県は順位に入らない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002119745",
    "cdCat02": "1003",
    "cdCat03": "1025",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002119745"
  },
  "denominator": "none",
  "surveyId": "regional-vegetable-production-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004013660",
        "cdCat02": "1003",
        "cdCat03": "1025",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004013660"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874409",
        "cdCat02": "009",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874409"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321002",
        "cdCat01": "003",
        "cdCat02": "003",
        "cdCat03": "220",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366113",
        "cdCat01": "003",
        "cdCat02": "003",
        "cdCat03": "220",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366113"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366197",
        "cdCat01": "003",
        "cdCat02": "003",
        "cdCat03": "220",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366197"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2012,
      2014,
      2016,
      2018,
      2020,
      2022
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
