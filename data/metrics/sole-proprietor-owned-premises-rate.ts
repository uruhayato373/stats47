import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorOwnedPremisesRate: MetricConfig = {
  "key": "sole-proprietor-owned-premises-rate",
  "title": "土地も建物も自分で持つ個人企業の割合",
  "description": "個人企業のうち、営業に使う土地と建物の両方を自分で所有している企業の割合。",
  "note": "個人で事業を営む人への抽出調査。建設業・製造業・卸売業・小売業・宿泊業・飲食サービス業・サービス業が対象で、農林漁業や医療は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421704",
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421704"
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
