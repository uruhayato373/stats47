import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const intraPrefectureMovingRateAge25to29: MetricConfig = {
  "key": "intra-prefecture-moving-rate-age-25to29",
  "title": "県内で引っ越した25〜29歳の割合",
  "description": "25〜29歳の人口に対する、同じ都道府県の別の市区町村へ移った人の割合。",
  "note": "その年齢の人口100人に対する割合。住民票を移した人だけの集計。同じ市区町村の中の引っ越しは含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003443100",
    "cdTab": "29",
    "cdCat01": "206",
    "cdCat02": "0",
    "cdCat03": "60000",
    "displayName": "住民基本台帳人口移動報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003443100"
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
        "statsDataId": "0004035374",
        "cdTab": "24",
        "cdCat01": "206",
        "cdCat02": "0",
        "cdCat03": "60000",
        "displayName": "住民基本台帳人口移動報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004035374"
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
