import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sideJobAgricultureShare: MetricConfig = {
  "key": "side-job-agriculture-share",
  "title": "副業が農業の人の割合",
  "description": "副業がある人のうち、副業の産業が農業・林業の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。兼業農家などが含まれる。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008468",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "1",
    "cdCat03": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "01"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008468"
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
    "colorScheme": "interpolateGreens",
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
