import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationAged85PlusMale: MetricConfig = {
  "key": "population-aged-85-plus-male",
  "title": "85歳以上人口",
  "subtitle": "男",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A142001",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020201",
    "cdCat01": "A142001",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1925,
      1940,
      1945,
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
      2005,
      2010,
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
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065920",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "1",
        "cdCat03": "R5",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065920"
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065920）から直接取る (単一の分類)。2020年は旧表 0003445162 の同じ分類で社会・人口統計体系の値と市区町村 1909/1911 一致を確認済み (2026-12-17)。残りは 2020年が 0 で表が「-」の 1 地域と浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。2025年の表で「-」(該当なし) の 2 地域は欠測になる。"
    },
    {
      "years": [
        1925
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        "cdCat01": "110",
        "cdCat02": "310",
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
        1975
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        1995
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410381",
        "cdCat01": "110",
        "cdCat02": "310",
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
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124350",
        "cdCat01": "00010",
        "cdCat02": "021",
        "cdCat03": "001",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124350"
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
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
