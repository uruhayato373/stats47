import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicClosureCount: MetricConfig = {
  "key": "clinic-closure-count",
  "title": "廃止された一般診療所の数",
  "description": "1年の間に廃止された一般診療所の数。",
  "note": "医療施設の動態調査の値。所在地で数える。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002013856",
    "cdTab": "13",
    "cdCat01": "1",
    "cdCat02": "2",
    "cdCat04": "1",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002013856"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421845",
        "cdTab": "13",
        "cdCat01": "1",
        "cdCat02": "2",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421845"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404701",
        "cdTab": "13",
        "cdCat01": "1",
        "cdCat02": "2",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404701"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003296002",
        "cdTab": "13",
        "cdCat01": "1",
        "cdCat02": "2",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003296002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013777",
        "cdTab": "13",
        "cdCat01": "1",
        "cdCat02": "2",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013777"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004012011",
        "cdTab": "13",
        "cdCat01": "1",
        "cdCat02": "2",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004012011"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "施設/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
