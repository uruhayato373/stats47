import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const informationIndustryTeleworkRate: MetricConfig = {
  "key": "information-industry-telework-rate",
  "title": "情報通信業のテレワーク実施率",
  "description": "情報通信業で働く人のうち、過去1年間にテレワークをした人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008506",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "07",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008506"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
