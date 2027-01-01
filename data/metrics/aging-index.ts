import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agingIndex: MetricConfig = {
  "key": "aging-index",
  "title": "老年化指数",
  "unit": "指数",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A03404",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        1920
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1930
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1940
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1950
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1955
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1965
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1190",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065933",
        "cdTab": "2025_42",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "3"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065933"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1920,
      1930,
      1940,
      1950,
      1955,
      1960,
      1965,
      1970,
      1975,
      1976,
      1977,
      1978,
      1979,
      1980,
      1981,
      1982,
      1983,
      1984,
      1985,
      1986,
      1987,
      1988,
      1989,
      1990,
      1991,
      1992,
      1993,
      1994,
      1995,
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
      2020,
      2021,
      2022,
      2025
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    "isReversed": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "15歳未満人口100人当たり",
  "denominator": { "kind": "population", "per": 100, "scope": "15歳未満" },
};
