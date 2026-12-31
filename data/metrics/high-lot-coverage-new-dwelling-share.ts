import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highLotCoverageNewDwellingShare: MetricConfig = {
  "key": "high-lot-coverage-new-dwelling-share",
  "title": "敷地の6割以上を建物が占める新築住宅の割合",
  "description": "着工した居住専用住宅の工事のうち、敷地利用率が60％以上のものが占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。敷地利用率は敷地面積に対する建物が占める面積の比。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114550",
    "cdTab": "11",
    "cdCat02": "11",
    "cdCat03": "12",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114550"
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
