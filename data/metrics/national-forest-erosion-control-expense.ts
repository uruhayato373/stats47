import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalForestErosionControlExpense: MetricConfig = {
  "key": "national-forest-erosion-control-expense",
  "title": "国有林の治山事業費",
  "description": "国有林で、山崩れや土砂の流出を防ぐために行った治山事業の費用。",
  "note": "各年度の値。",
  "unit": "百万円",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049051",
    "valueScale": 0.001,
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "国有林野事業統計書",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049051"
  },
  "denominator": "none",
  "surveyId": "national-forest-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
    "isCalculated": false
  },
  "isActive": true
};
