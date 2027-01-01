import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const youngPopulationRatio: MetricConfig = {
  "key": "young-population-ratio",
  "title": "15歳未満人口割合",
  "subtitle": "男女計",
  "description": "総人口に占める15歳未満人口の割合です。地域の年少人口の厚みを示し、65歳以上人口割合や生産年齢人口割合と合わせて人口構造を読みます。",
  "note": "2025年は令和7年国勢調査の原数値（年齢「不詳」を除いて算出）で、2020年以前の国勢調査年と同じ定義です。報道で使われる不詳補完値とは小数点以下が異なります。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A03501",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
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
      1980,
      1985,
      1990,
      1995,
      2000,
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
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065933",
        "cdTab": "2025_42",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "1",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065933",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の原数値の表から直接取る",
    },
    {
      "years": [
        1920
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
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
        "statsDataId": "0003407040",
        "cdTab": "1890",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407040"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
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
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "young-population-ratio-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "young-population-ratio-female",
        "label": "女性",
      },
    ],
  },
  "isActive": true,
};
