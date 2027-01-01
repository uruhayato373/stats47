import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const seniorCertifiedFarmerCount: MetricConfig = {
  "key": "senior-certified-farmer-count",
  "title": "65歳以上の認定農業者の数",
  "description": "認定農業者のうち65歳以上の人の数。",
  "note": "法人を除く認定農業者の年齢。市町村と都道府県が認定した数で、国の認定は含まない。各年とも3月末時点。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049548",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1027",
        "1029",
        "1031",
        "1033",
        "1035"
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
            "1017",
            "1019",
            "1021",
            "1023",
            "1025"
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
            "017",
            "019",
            "021",
            "023",
            "025"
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
            "180",
            "190",
            "200",
            "210",
            "220"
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
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125008",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1017",
            "1019",
            "1021",
            "1023",
            "1025"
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
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002074545",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1017",
            "1019",
            "1021",
            "1023",
            "1025"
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
            "1017",
            "1019",
            "1021",
            "1023",
            "1025"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2019,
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
