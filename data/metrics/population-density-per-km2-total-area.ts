import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationDensityPerKm2TotalArea: MetricConfig = {
  "key": "population-density-per-km2-total-area",
  "title": "総面積1km²当たり人口密度",
  "denominator": { "kind": "area", "per": 1, "scope": "総" },
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A01201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  // 市区町村は国勢調査の公表値 (人口密度) をそのまま使う。社会・人口統計体系の市区町村表には総面積当たりの系列が無い
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065882",
    "cdTab": "2025_48",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065882",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1920,
      1925,
      1930,
      1935,
      1940,
      1945,
      1947,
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
      2023,
      2024,
      2025
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445099",
        "cdTab": "2020_48",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445099"
      },
      "reason": "市区町村の2020年は令和2年国勢調査の同じ表（人口密度）から取る。2025年は人口（0004065881）を面積（参考）で割った値と 1,912 市区町村で一致し、根室市だけは公表値が歯舞群島の面積を除いて計算されているため異なる (2026-12-26)。都道府県の値は変えない。",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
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
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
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
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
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
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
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
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1947
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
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
        "statsDataId": "0003411212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065882",
        "cdTab": "2025_48",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065882"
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
        "statsDataId": "0003410212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410212"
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
        "statsDataId": "0003410212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410212"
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
        "statsDataId": "0003410212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410212"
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
        "statsDataId": "0003410212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1920
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410212",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410212"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003148500",
        "cdCat01": "00710",
        "cdTab": "104",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003148500"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411171",
        "cdCat01": "150",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411171"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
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
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
