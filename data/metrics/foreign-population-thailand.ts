import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationThailand: MetricConfig = {
  "key": "foreign-population-thailand",
  "title": "外国人人口",
  "subtitle": "タイ",
  "description": "国勢調査で国籍がタイの人の数です。",
  "note": "国籍が分からない人は含みません。「外国人登録人口」の指標とは調べ方が違います。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445246",
    "cdCat01": "0",
    "cdCat02": "104",
    "cdCat03": "00",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445246"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004066049",
    "cdCat01": "0",
    "cdCat02": "104",
    "cdTab": "2025_01",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066049"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003153680",
        "cdCat04": "0050",
        "cdTab": "204",
        "cdCat01": "00710",
        "cdCat02": "0000",
        "cdCat03": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003153680"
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
        "statsDataId": "0003038640",
        "cdCat04": "005",
        "cdTab": "020",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038640"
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
        "statsDataId": "0000033895",
        "cdCat04": "004",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "T01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033895"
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
        "statsDataId": "0003405288",
        "cdCat01": "140",
        "cdTab": "204",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003405288"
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
        "statsDataId": "0000032336",
        "cdCat04": "005",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "T01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000032336"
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
        "statsDataId": "0004066065",
        "cdCat02": "104",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat03": "00",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066065"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445244",
        "cdCat01": "0",
        "cdCat02": "104",
        "cdTab": "2020_01",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445244"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003148596",
        "cdCat01": "0050",
        "cdCat02": "0000",
        "cdCat03": "00710",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003148596"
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
        "statsDataId": "0003038639",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "005",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038639"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "surveyId": "census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1995,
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
  "isActive": true,
};
