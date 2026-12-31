import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const touristFarmCount: MetricConfig = {
  "key": "tourist-farm-count",
  "title": "観光農園の数",
  "subtitle": "農業経営体",
  "description": "観光農園を営む農業経営体の数。",
  "note": "農林水産省「6次産業化総合調査」の値。標本調査からの推計で、回答が少ない県には地域の平均を使った推計が含まれる。経営体数は10単位で示されるため、同じ順位の県が多い。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038818",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "６次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038818"
  },
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111813",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111813"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066812",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066812"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995885",
        "cdCat02": "1003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995885"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001902579",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001902579"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879400",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879400"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001786013",
        "cdCat02": "003",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001786013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282455",
        "cdCat01": "003",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282455"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295137",
        "cdTab": "100",
        "cdCat01": "140",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295137"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216389",
        "cdCat01": "003",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216389"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "surveyId": "sixth-industry-survey",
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
    "colorScheme": "interpolateGreens",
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
        "unit": "経営体/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
