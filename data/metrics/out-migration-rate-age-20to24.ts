import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const outMigrationRateAge20to24: MetricConfig = {
  "key": "out-migration-rate-age-20to24",
  "title": "20〜24歳の転出率",
  "description": "20〜24歳の人口に対する、ほかの都道府県へ転出した人の割合。",
  "note": "その年齢の人口100人に対する割合。住民票を移した人だけの集計。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003443099",
    "cdTab": "31",
    "cdCat01": "205",
    "cdCat02": "0",
    "cdCat03": "60000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003443099"
  },
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "supplementalSources": [
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004035373",
        "cdTab": "26",
        "cdCat01": "205",
        "cdCat02": "0",
        "cdCat03": "60000",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004035373"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた別の回の表から補う"
    }
  ],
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
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
