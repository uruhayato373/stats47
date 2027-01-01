import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorFoundedBefore1985Rate: MetricConfig = {
  "key": "sole-proprietor-founded-before-1985-rate",
  "title": "開業から40年ほど続く個人企業の割合",
  "description": "個人企業のうち、事業所を昭和59年以前に開いた企業の割合。",
  "note": "個人で事業を営む人への抽出調査。建設業・製造業・卸売業・小売業・宿泊業・飲食サービス業・サービス業が対象で、農林漁業や医療は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421703",
    "cdTab": "920",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "個人企業経済調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421703"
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
    "colorScheme": "interpolateBlues",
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
