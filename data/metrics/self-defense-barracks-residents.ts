import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const selfDefenseBarracksResidents: MetricConfig = {
  "key": "self-defense-barracks-residents",
  "title": "自衛隊の営舎内に住む人の数",
  "description": "自衛隊の営舎内や艦船内に居住している自衛官の人数。",
  "note": "調査時点でその施設に3か月以上住んでいるか住むことになっている人を、施設の所在地で数える。駐屯地や基地の配置がそのまま表れる。",
  "unit": "人",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066071",
    "cdCat02": "24",
    "cdCat01": "0",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066071"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003445259",
    "cdCat01": "0",
    "cdCat02": "24",
    "cdTab": "2020_22",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445259"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445259",
        "cdCat02": "24",
        "cdCat01": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445259"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003152500",
        "cdCat01": "0280",
        "cdCat02": "0000",
        "cdCat03": "0000",
        "cdCat04": "0000",
        "cdCat05": "00710",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003152500"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0003038594",
        "cdCat05": "0260",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038594"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000033807",
        "cdCat04": "026",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "T01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033807"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000032972",
        "cdCat04": "026",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat05": "T01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032972"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000031315",
        "cdCat04": "002",
        "cdCat03": "004",
        "cdCat01": "00700",
        "cdCat02": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000031315"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000030343",
        "cdCat02": "004",
        "cdCat01": "00700",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030343"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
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
        "statsDataId": "0000030018",
        "cdCat01": "00700",
        "cdCat02": "006",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000030018"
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
        "statsDataId": "0003153342",
        "cdCat01": "00710",
        "cdCat02": "0750",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003153342"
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
        "statsDataId": "0003038595",
        "cdCat01": "00710",
        "cdCat02": "061",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038595"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
