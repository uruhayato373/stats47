import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsWithLifeInsuranceSavingsRate: MetricConfig = {
  "key": "households-with-life-insurance-savings-rate",
  "title": "生命保険などに加入している世帯の割合",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、単身を含むすべての世帯のうち、生命保険などの貯蓄を持つ世帯の割合。",
  "note": "調査した年の10月末時点。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056040",
    "cdTab": "05-2024",
    "cdCat01": "0",
    "cdCat02": "53",
    "cdCat03": "0",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056040"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003426517",
        "cdTab": "05-2019",
        "cdCat01": "0",
        "cdCat02": "53",
        "cdCat03": "0",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003426517"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2019,
      2024
    ]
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
