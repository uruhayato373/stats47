import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netMigrationRateFemale: MetricConfig = {
  "key": "net-migration-rate-female",
  "title": "女性の転入超過率",
  "description": "女性の人口に対する、ほかの都道府県からの転入から転出を引いた人数の割合。",
  "note": "人口100人に対する割合。住民票を移した人だけの集計で、外国人を含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003443098",
    "cdTab": "27",
    "cdCat01": "60000",
    "cdCat02": "2",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003443098"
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
        "cdCat01": "000",
        "cdCat02": "2",
        "cdCat03": "60000",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004035373"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の表から補う"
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
