import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleStoryNewDwellingBuildingStarts: MetricConfig = {
  "key": "single-story-new-dwelling-building-starts",
  "title": "平屋の住宅の着工棟数",
  "description": "着工した居住専用住宅のうち、地上1階建て（平屋）の棟数。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "棟",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114509",
    "cdTab": "12",
    "cdCat01": "11",
    "cdCat02": "12",
    "cdCat03": "12",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114509"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "棟/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
