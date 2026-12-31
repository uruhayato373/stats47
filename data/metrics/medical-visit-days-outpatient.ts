import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalVisitDaysOutpatient: MetricConfig = {
  "key": "medical-visit-days-outpatient",
  "title": "通院などの受診延べ日数",
  "description": "1年間の入院以外（通院や往診など）の受診の延べ日数。",
  "note": "概算医療費（労災や全額自費の分は含まない）で、医療機関がある都道府県で数える。",
  "unit": "万日",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003276756",
    "cdTab": "370",
    "cdCat01": "240",
    "displayName": "「医療費の動向」調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003276756"
  },
  "denominator": "none",
  "surveyId": "medical-expenditure-trend",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2021
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "万日/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
