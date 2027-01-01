import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorExpansionIntentionRate: MetricConfig = {
  "key": "sole-proprietor-expansion-intention-rate",
  "title": "事業を広げたい個人企業の割合",
  "description": "個人企業のうち、今後の事業について「事業の拡大・店舗の増設を図りたい」と答えた企業の割合。",
  "note": "個人で事業を営む人への抽出調査。建設業・製造業・卸売業・小売業・宿泊業・飲食サービス業・サービス業が対象で、農林漁業や医療は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421720",
    "cdTab": "920",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "01"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "個人企業経済調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421720"
  },
  "denominator": "none",
  "surveyId": "sole-proprietor-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
