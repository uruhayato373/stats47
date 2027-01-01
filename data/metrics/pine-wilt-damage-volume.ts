import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pineWiltDamageVolume: MetricConfig = {
  "key": "pine-wilt-damage-volume",
  "title": "松くい虫の被害量",
  "subtitle": "民有林と国有林の合計",
  "description": "松くい虫の被害を受けた松の木の体積。",
  "note": "数字が得られない県は値を載せていない。",
  "unit": "千m3",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004048910",
    "cdCat02": "1005",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林病害虫被害量",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
  },
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048910",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -2
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015758",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -4
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048910",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -4
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015758",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -3
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002015758",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -2
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002015758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048910",
        "cdCat02": "1004",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048910",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -3
        },
        "displayName": "森林病害虫被害量",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048910"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2024
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
