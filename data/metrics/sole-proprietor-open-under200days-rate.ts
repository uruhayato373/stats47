import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorOpenUnder200daysRate: MetricConfig = {
  "key": "sole-proprietor-open-under200days-rate",
  "title": "営業日が年200日に満たない個人企業の割合",
  "description": "個人企業のうち、1年間の営業日数が200日未満の企業の割合。",
  "note": "個人で事業を営む人への抽出調査。建設業・製造業・卸売業・小売業・宿泊業・飲食サービス業・サービス業が対象で、農林漁業や医療は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421719",
    "cdTab": "920",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "4"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "個人企業経済調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421719"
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
