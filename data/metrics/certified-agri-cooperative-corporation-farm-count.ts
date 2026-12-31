import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedAgriCooperativeCorporationFarmCount: MetricConfig = {
  "key": "certified-agri-cooperative-corporation-farm-count",
  "title": "認定農業者のうち農事組合法人の数",
  "description": "認定農業者の法人のうち農事組合法人の数。",
  "note": "市町村と都道府県が認定した数で、国の認定は含まない。各年とも3月末時点。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049548",
    "cdCat02": "1039",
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
        "statsDataId": "0002125044",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125044"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334094",
        "cdCat01": "001",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334094"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003416878",
        "cdTab": "100",
        "cdCat01": "100",
        "areaAxis": {
          "axis": "area",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003416878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001916866",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001916866"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002125009",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002125009"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002011905",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002011905"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003334085",
        "cdCat01": "001",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003334085"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002074546",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業経営改善計画の営農類型別認定状況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002074546"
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
