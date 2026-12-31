import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmRelatedBusinessWorkerCount: MetricConfig = {
  "key": "farm-related-business-worker-count",
  "title": "農業の6次産業化の事業に従事する人の数",
  "description": "農産物の加工や直売所、観光農園などの事業に従事する人の数（役員や家族を含む）。",
  "note": "農業経営体や農業協同組合などを対象にした標本調査からの推計値。調査対象が特定される県の値は公表されないことがある。",
  "unit": "百人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038811",
    "cdCat02": "1021",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "6次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038811"
  },
  "denominator": "none",
  "surveyId": "sixth-industry-survey",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111806",
        "cdCat02": "1021",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111806"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066805",
        "cdCat02": "1021",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066805"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995878",
        "cdCat02": "1021",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001902525",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001902525"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879326",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879326"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001785960",
        "cdCat02": "001",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001785960"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282395",
        "cdCat01": "001",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282395"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003294613",
        "cdTab": "170",
        "cdCat01": "120",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003294613"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216324",
        "cdCat01": "001",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216324"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003294612",
        "cdTab": "170",
        "cdCat01": "120",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003294612"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2013,
    "to": 2023
  },
  "yearFormat": "fiscal",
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
    "isCalculated": false
  },
  "isActive": true
};
