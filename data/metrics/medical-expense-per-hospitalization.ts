import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalExpensePerHospitalization: MetricConfig = {
  "key": "medical-expense-per-hospitalization",
  "title": "入院1件当たりの医療費",
  "description": "入院1回当たりの医療費の推計値。",
  "note": "概算医療費（労災や全額自費の分は含まない）で、医療機関がある都道府県で数える。",
  "unit": "万円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003295724",
    "cdTab": "660",
    "displayName": "「医療費の動向」調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003295724"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
