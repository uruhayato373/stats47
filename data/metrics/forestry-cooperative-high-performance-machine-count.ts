import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryCooperativeHighPerformanceMachineCount: MetricConfig = {
  "key": "forestry-cooperative-high-performance-machine-count",
  "title": "森林組合が持つ高性能林業機械の台数",
  "description": "ハーベスタ、プロセッサ、フォワーダなどの高性能林業機械のうち、森林組合が所有する台数の合計。",
  "note": "森林組合の一斉調査に調査票を出した組合の集計。組合の合併や未提出で年ごとに対象が変わる。",
  "unit": "台",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043673",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1046",
        "1050",
        "1054",
        "1058",
        "1062",
        "1066",
        "1070",
        "1074"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林組合一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043673"
  },
  "denominator": "none",
  "surveyId": "forest-owners-cooperative-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111292",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1046",
            "1050",
            "1054",
            "1058",
            "1062",
            "1066",
            "1070",
            "1074"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111292"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002065871",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1046",
            "1050",
            "1054",
            "1058",
            "1062",
            "1066",
            "1070",
            "1074"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002065871"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002006698",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1046",
            "1050",
            "1054",
            "1058",
            "1062",
            "1066",
            "1070",
            "1074"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002006698"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015,
        2016,
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408490",
        "cdTab": "0490",
        "cdCat01": "110",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "140",
            "150",
            "160",
            "170",
            "180",
            "190",
            "200",
            "210"
          ]
        },
        "displayName": "森林組合一斉調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408490"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2017,
      2020,
      2021,
      2022,
      2023
    ]
  },
  "yearFormat": "fiscal",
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
