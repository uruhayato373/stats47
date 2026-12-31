import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intraPrefectureMigrationRate: MetricConfig = {
  "key": "intra-prefecture-migration-rate",
  "title": "県内のほかの市区町村へ引っ越した人の割合",
  "description": "同じ都道府県の中で市区町村をまたいで住所を移した人の、人口に対する割合。",
  "note": "住民基本台帳に基づく届出を集計したもの。日本人と外国人の合計。同じ市区町村の中の引っ越しは含まない。2024年以前は分母が推計人口で作り方が違うため載せていない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004035372",
    "cdTab": "24",
    "cdCat01": "60000",
    "cdCat02": "0",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004035372"
  },
  "denominator": "none",
  "surveyId": "resident-registry-migration-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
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
