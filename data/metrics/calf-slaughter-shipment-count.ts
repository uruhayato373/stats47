import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const calfSlaughterShipmentCount: MetricConfig = {
  "key": "calf-slaughter-shipment-count",
  "title": "と畜用の子牛の出荷頭数",
  "description": "と畜場に出荷された子牛を、出荷した県ごとに数えた頭数。",
  "note": "と畜した県ではなく出荷した県に数える。肥育のために売買する子牛は含まない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004037207",
    "cdCat02": "1433",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037207"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111139",
        "cdCat02": "1433",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111139"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066171",
        "cdCat02": "1433",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066171"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995491",
        "cdCat02": "1433",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995491"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001899393",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001899393"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003275352",
        "cdCat02": "00000",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003275352"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001876177",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001876177"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874930",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874930"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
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
