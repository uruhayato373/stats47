import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dentalExtraoralVacuumClinicRate: MetricConfig = {
  "key": "dental-extraoral-vacuum-clinic-rate",
  "title": "口腔外バキュームがある歯科診療所の割合",
  "description": "歯科診療所のうち、治療で飛び散る粉じんを吸う口腔外バキュームがある施設の割合。",
  "note": "歯科診療所の所在地で数える。2023年の調査の値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024924",
    "cdTab": "31",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "280"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024924"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
