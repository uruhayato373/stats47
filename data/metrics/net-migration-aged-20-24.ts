import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationAged2024: MetricConfig = {
  "key": "net-migration-aged-20-24",
  "title": "転入超過数",
  "subtitle": "20〜24歳",
  "description": "ほかの都道府県から転入した20〜24歳の人の数から、ほかの都道府県へ転出した同じ年代の人の数を引いた数。",
  "note": "住民基本台帳に基づく届出を集計したもの。日本人と外国人の合計。年齢は移動した時点のもの。マイナスは転出超過を示す。国外との移動は含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420482",
    "cdTab": "04",
    "cdCat02": "0",
    "cdCat03": "60000",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "205"
      ]
    },
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003419945",
    "cdCat01": "205",
    "cdCat02": "0",
    "cdCat03": "60000",
    "cdTab": "04",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003419945"
  },
  "supplementalSources": [
    {
      "years": [
        2018,
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003461892",
        "cdCat01": "0",
        "cdCat02": "60000",
        "cdCat03": "205",
        "cdTab": "04",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003461892"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture",
    "city"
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
