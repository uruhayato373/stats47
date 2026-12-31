import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const youngCertifiedFarmerCount: MetricConfig = {
  "key": "young-certified-farmer-count",
  "title": "39歳以下の認定農業者の数",
  "description": "認定農業者のうち39歳以下の人の数。",
  "note": "法人を除く認定農業者の年齢。市町村と都道府県が認定した数で、国の認定は含まない。各年とも3月末時点。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049548",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1011",
        "1013",
        "1015"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業経営改善計画の営農類型別認定状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049548"
  },
  "denominator": "none",
  "surveyId": "certified-farmer-status",
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125023",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1001",
            "1003",
            "1005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125023"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334093",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "003",
            "005"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334093"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003416877",
        "cdTab": "100",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "100",
            "110",
            "120"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003416877"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001916865",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "001",
            "003",
            "005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001916865"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125008",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1001",
            "1003",
            "1005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125008"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002011904",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1001",
            "1003",
            "1005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334084",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "001",
            "003",
            "005"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334084"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002074545",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1001",
            "1003",
            "1005"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002074545"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2016,
      2017,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024,
      2025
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
