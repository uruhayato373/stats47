import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const qingGengCaiWholesaleMarketShipmentVolume: MetricConfig = {
  "key": "qing-geng-cai-wholesale-market-shipment-volume",
  "title": "ちんげんさいの市場出荷量",
  "subtitle": "主な消費地の市場向け",
  "description": "県内の産地から主な消費地の青果物卸売市場へ出荷され、卸売されたちんげんさいの量。",
  "note": "県の生産量の全体ではなく、主な消費地の卸売市場へ出荷された量。地元の市場や直売などの分は含まれないことがある。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002114340",
    "cdCat02": "1001",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "1001",
        "1002",
        "1004",
        "1006",
        "1007",
        "1008",
        "1009",
        "1010",
        "1011"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "青果物卸売市場調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002114340"
  },
  "denominator": "none",
  "surveyId": "fruit-vegetable-wholesale-market-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002120396",
        "cdCat02": "1001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "1001",
            "1002",
            "1004",
            "1006",
            "1007",
            "1008",
            "1009",
            "1010",
            "1011"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002120396"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002008550",
        "cdCat02": "1001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "1001",
            "1002",
            "1004",
            "1006",
            "1007",
            "1008",
            "1009",
            "1010",
            "1011"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002008550"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001910597",
        "cdCat02": "001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "001",
            "002",
            "004",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001910597"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001873518",
        "cdCat02": "001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "001",
            "002",
            "004",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001873518"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001872192",
        "cdCat02": "001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "001",
            "002",
            "004",
            "006",
            "007",
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001872192"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003322181",
        "cdTab": "100",
        "cdCat01": "10250",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "100",
            "110",
            "120",
            "130",
            "140",
            "150",
            "160",
            "170",
            "180"
          ]
        },
        "timeScope": "annual",
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003322181"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044419",
        "cdCat02": "1001",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "1001",
            "1002",
            "1004",
            "1006",
            "1007",
            "1008",
            "1009",
            "1010",
            "1011"
          ]
        },
        "timeScope": "annual",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "青果物卸売市場調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044419"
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
      2018,
      2019,
      2020,
      2021,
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
