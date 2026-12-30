import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newFisheryWorkersEmployedRate: MetricConfig = {
  "key": "new-fishery-workers-employed-rate",
  "title": "新しく漁業に就いた人のうち雇われて就いた人の割合",
  "description": "漁業の新規就業者のうち、漁業に雇われて就いた人の割合。残りは、個人経営体の自家漁業のみに就いた人。",
  "note": "海に面した39都道府県が対象。新しく就いた人が10人に満たない県もあり、そうした県の割合は大きく振れやすい。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004031143",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004031143",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1029"
      ],
      "denominatorCodes": [
        "1026"
      ]
    }
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
  "isActive": true,
};
