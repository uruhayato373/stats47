import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const miniKabochaHarvestVolume: MetricConfig = {
  "key": "mini-kabocha-harvest-volume",
  "title": "ミニかぼちゃの収穫量",
  "description": "地域特産野菜生産状況調査で、1年間に収穫されたミニかぼちゃの重さ。",
  "note": "主な野菜を調べる作物統計調査とは別の、2年ごとの調査の値。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004013660",
    "cdCat02": "1002",
    "cdCat03": "1020",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004013660"
  },
  "denominator": "none",
  "surveyId": "regional-vegetable-production-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119745",
        "cdCat02": "1002",
        "cdCat03": "1020",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119745"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた次の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874420",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874420"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003321013",
        "cdCat01": "003",
        "cdCat02": "002",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003321013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366209",
        "cdCat01": "003",
        "cdCat02": "002",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366209"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366124",
        "cdCat01": "003",
        "cdCat02": "002",
        "cdCat03": "320",
        "displayName": "地域特産野菜生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366124"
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
