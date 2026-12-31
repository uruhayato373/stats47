import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmHouseholdMemberAged65PlusShare: MetricConfig = {
  "key": "farm-household-member-aged-65-plus-share",
  "title": "農業を営む世帯の高齢化率",
  "description": "個人経営体の世帯員のうち、65歳以上の人の割合。",
  "note": "個人経営体は、世帯で農業をする経営体（法人にしたものを除く）。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926072",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "013",
        "014",
        "015",
        "016",
        "017"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926072"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
