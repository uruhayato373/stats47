import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const threeStoryOrHigherFloorAreaShare: MetricConfig = {
  "key": "three-story-or-higher-floor-area-share",
  "title": "着工床面積に占める3階建て以上の建物の割合",
  "description": "着工した建物の床面積のうち、地上3階建て以上の建物が占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114509",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat03": "11",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "14",
        "15",
        "16",
        "17",
        "18",
        "19",
        "20"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
