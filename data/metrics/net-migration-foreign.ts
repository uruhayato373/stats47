import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationForeign: MetricConfig = {
  "key": "net-migration-foreign",
  "title": "外国人の転入超過数",
  "description": "ほかの都道府県から転入した外国人の数から、ほかの都道府県へ転出した外国人の数を引いた数。",
  "note": "住民基本台帳に基づく届出を集計したもの。マイナスは転出超過を示す。国外から直接来た人や、国外へ出た人は含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420482",
    "cdTab": "04",
    "cdCat01": "000",
    "cdCat02": "0",
    "cdCat03": "62000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003419945",
    "cdCat01": "000",
    "cdCat02": "0",
    "cdCat03": "62000",
    "cdTab": "04",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003419945"
  },
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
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
