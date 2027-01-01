import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soleProprietorMaterialCostRate: MetricConfig = {
  "key": "sole-proprietor-material-cost-rate",
  "title": "仕入価格の上昇に悩む個人企業の割合",
  "description": "個人企業のうち、経営上の一番の問題に「原材料価格・仕入価格の上昇」を挙げた企業の割合。",
  "note": "個人で事業を営む人への抽出調査。建設業・製造業・卸売業・小売業・宿泊業・飲食サービス業・サービス業が対象で、農林漁業や医療は含まない。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003421714",
    "cdTab": "920",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "09"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "個人企業経済調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003421714"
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
    "colorScheme": "interpolateOranges",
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
