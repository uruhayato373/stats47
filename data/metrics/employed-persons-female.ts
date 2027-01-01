import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employedPersonsFemale: MetricConfig = {
  "key": "employed-persons-female",
  "title": "就業者数",
  "subtitle": "女",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F110202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [
        1950
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1955
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1965
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1975
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "120",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020206",
    "cdCat01": "F110202",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1950,
      1955,
      1960,
      1965,
      1970,
      1975,
      1980,
      1985,
      1990,
      1995,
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
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
