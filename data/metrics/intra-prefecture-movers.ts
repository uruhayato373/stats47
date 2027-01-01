import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intraPrefectureMovers: MetricConfig = {
  "key": "intra-prefecture-movers",
  "title": "県内のほかの市区町村へ引っ越した人の数",
  "description": "同じ都道府県の中で市区町村をまたいで住所を移した人の数。",
  "note": "住民基本台帳に基づく届出を集計したもの。日本人と外国人の合計。同じ市区町村の中の引っ越しは含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003422656",
    "cdTab": "01",
    "cdCat01": "03",
    "cdCat02": "60000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003422656"
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003422373",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdTab": "01",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003422373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2025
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
