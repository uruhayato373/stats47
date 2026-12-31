import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teleworkSatelliteOfficeRate: MetricConfig = {
  "key": "telework-satellite-office-rate",
  "title": "サテライトオフィスでテレワークする人の割合",
  "description": "テレワークをした人のうち、主な場所がサテライトオフィスの人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。分母はテレワークをして場所を答えた人。該当者は県によって少ない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008469",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "17"
      ],
      "denominatorCodes": [
        "16",
        "17",
        "18"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008469"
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
