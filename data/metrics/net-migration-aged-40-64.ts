import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationAged4064: MetricConfig = {
  "key": "net-migration-aged-40-64",
  "title": "転入超過数",
  "subtitle": "40〜64歳",
  "description": "ほかの都道府県から転入した40〜64歳の人の数から、ほかの都道府県へ転出した同じ年代の人の数を引いた数。",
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
        "209",
        "210",
        "211",
        "212",
        "213"
      ]
    },
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
  },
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
