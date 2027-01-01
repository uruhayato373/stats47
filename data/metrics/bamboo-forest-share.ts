import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bambooForestShare: MetricConfig = {
  "key": "bamboo-forest-share",
  "title": "森林のうち竹林の割合",
  "description": "森林の面積のうち、竹が主に生えている竹林が占める割合。",
  "note": "森林法にもとづく森林計画の対象の森林の値（令和4年3月31日現在）。竹林が無い北海道と青森県は順位に含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066468",
    "cdCat02": "1016",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1033"
      ],
      "denominatorCodes": [
        "1046"
      ]
    },
    "areaTables": "forest-resources-2022",
    "displayName": "森林資源の現況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066468"
  },
  "denominator": "none",
  "surveyId": "forest-resources-status",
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
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
