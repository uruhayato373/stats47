import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodenHousingStartsShare: MetricConfig = {
  "key": "wooden-housing-starts-share",
  "title": "着工住宅に占める木造の割合",
  "description": "着工した新設住宅の戸数のうち、木造が占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。新設住宅の戸数。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119735",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat03": "11",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119735"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1988,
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
