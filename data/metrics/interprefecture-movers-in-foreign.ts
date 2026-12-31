import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const interprefectureMoversInForeign: MetricConfig = {
  "key": "interprefecture-movers-in-foreign",
  "title": "県外から転入した外国人の数",
  "description": "ほかの都道府県から住所を移してきた外国人の数。",
  "note": "住民基本台帳に基づく届出を集計したもの。国外から直接転入した人は含まない。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003420482",
    "cdTab": "02",
    "cdCat01": "000",
    "cdCat02": "0",
    "cdCat03": "62000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003420482"
  },
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture"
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
