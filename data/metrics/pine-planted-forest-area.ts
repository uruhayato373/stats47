import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pinePlantedForestArea: MetricConfig = {
  "key": "pine-planted-forest-area",
  "title": "マツ類の人工林の面積",
  "description": "人工林のうち、マツ類の森林の面積。",
  "note": "森林法にもとづく森林計画の対象の森林の値（令和4年3月31日現在）。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066524",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林資源の現況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066524"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
