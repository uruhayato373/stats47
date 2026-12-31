import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryMarketOtherSales: MetricConfig = {
  "key": "fishery-market-other-sales",
  "title": "水産物直売所の水産物以外の商品の販売金額",
  "description": "漁業経営体と漁協などが営む水産物直売所の1年間の販売金額のうち、水産物と水産加工品以外の商品の分。",
  "note": "漁業経営体や漁業協同組合などを対象にした標本調査からの推計値。海のない県は含まれない。事業体が少ない県は値が大きく振れる。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038826",
    "cdCat02": "1017",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "6次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038826"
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
        "statsDataId": "0002111821",
        "cdCat02": "1017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111821"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066820",
        "cdCat02": "1017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066820"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995894",
        "cdCat02": "1017",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995894"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001902642",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001902642"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003216467",
        "cdCat01": "007",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003216467"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003298423",
        "cdTab": "260",
        "cdCat01": "180",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003298423"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282524",
        "cdCat01": "006",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282524"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001785917",
        "cdCat02": "006",
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001785917"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879463",
        "cdCat02": "006",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "6次産業化総合調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879463"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2013,
      2014,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023
    ]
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
