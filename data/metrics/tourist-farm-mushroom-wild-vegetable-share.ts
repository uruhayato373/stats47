import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const touristFarmMushroomWildVegetableShare: MetricConfig = {
  "key": "tourist-farm-mushroom-wild-vegetable-share",
  "title": "きのこ・山菜を扱う観光農園の割合",
  "description": "農業経営体が営む観光農園のうち、きのこ・山菜を扱う経営体の割合（複数回答）。",
  "note": "農業経営体や農業協同組合などを対象にした標本調査からの推計値。調査対象が特定される県の値は公表されないことがある。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038818",
    "cdCat02": "1027",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "6次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038818"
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
        "statsDataId": "0002111813",
        "cdCat02": "1027",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111813"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066812",
        "cdCat02": "1027",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066812"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001902582",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001902582"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879403",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879403"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001786016",
        "cdCat02": "006",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001786016"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282458",
        "cdCat01": "006",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282458"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003295138",
        "cdTab": "100",
        "cdCat01": "150",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003295138"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216392",
        "cdCat01": "006",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216392"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995885",
        "cdCat02": "1027",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995885"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
