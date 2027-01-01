import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marketMilkShippedInVolume: MetricConfig = {
  "key": "market-milk-shipped-in-volume",
  "title": "飲用牛乳の県外からの入荷量",
  "description": "ほかの都道府県の工場から入ってきた飲用牛乳(牛乳・加工乳・成分調整牛乳)の量。",
  "note": "飲むための牛乳類が対象で、生乳は含まない。",
  "unit": "kl",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003283384",
    "cdTab": "140",
    "cdCat01": "110",
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003283384"
  },
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002116949",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002116949"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003419826",
        "cdCat01": "00000",
        "cdCat02": "010",
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003419826"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001879794",
        "cdCat01": "023",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001879794"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044002",
        "cdCat02": "1001",
        "timeScope": "annual",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044002"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111769",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111769"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001997388",
        "cdCat02": "1001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001997388"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      1997,
      1998,
      1999,
      2000,
      2001,
      2002,
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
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
