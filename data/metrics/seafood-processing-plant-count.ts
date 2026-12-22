import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const seafoodProcessingPlantCount: MetricConfig = {
  "key": "seafood-processing-plant-count",
  "title": "水産加工場の数",
  "subtitle": "個人・会社・組合などの合計",
  "description": "水産物を加工する工場の数。",
  "note": "2023年11月1日現在。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002146480",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002146480"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "fishery-census",
  "isActive": true,
};
