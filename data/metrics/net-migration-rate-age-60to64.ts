import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationRateAge60to64: MetricConfig = {
  "key": "net-migration-rate-age-60to64",
  "title": "60〜64歳の転入超過率",
  "description": "60〜64歳の、ほかの都道府県からの転入者数から転出者数を引いた数の、同じ年齢の人口に対する割合。",
  "note": "その年齢の人口100人に対する割合。住民票を移した人だけの集計。マイナスは出て行く人の方が多いことを表す。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003443099",
    "cdTab": "27",
    "cdCat01": "213",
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
        "cdTab": "27",
        "cdCat01": "213",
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
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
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
