import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const telework80PercentPlusRate: MetricConfig = {
  "key": "telework-80-percent-plus-rate",
  "title": "ほぼテレワークで働く人の割合",
  "description": "テレワークをした人のうち、年間の就業日の80%以上がテレワークだった人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。分母はテレワークをして頻度を答えた人。",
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
        "15"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14",
        "15"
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
