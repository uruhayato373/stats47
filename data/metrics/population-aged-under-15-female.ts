import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationAgedUnder15Female: MetricConfig = {
  "key": "population-aged-under-15-female",
  "title": "15歳未満人口",
  "subtitle": "女",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A130102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020201",
    "cdCat01": "A130102",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {"years": [1920, 1925, 1930, 1935, 1940, 1945, 1950, 1955, 1960, 1965, 1970, 1975, 1976, 1977, 1978, 1979, 1980, 1981, 1982, 1983, 1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025]},
  "supplementalSources": [
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065920",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "2",
        "cdCat03": "R1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065920"
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065920）から直接取る (単一の分類)。2020年は旧表 0003445162 の同じ分類で社会・人口統計体系の値と市区町村 1908/1911 一致を確認済み (2026-12-17)。残りは 2020年が 0 で表が「-」の 2 地域と浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。"
    },
    {
      "years": [
        1920
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1925
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1930
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1935
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1940
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1945
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1950
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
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
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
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
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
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
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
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
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1975,
        1980,
        1985,
        1990,
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "120",
        "cdCat02": "380",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
