import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const paddyFieldSurfaceShare: MetricConfig = {
  "key": "paddy-field-surface-share",
  "title": "田の面積のうち、あぜを除いた部分の割合",
  "description": "作物統計調査の面積調査で、田の面積のうち、あぜ(畦畔)を除いて稲などを作れる部分(本地)が占める割合。",
  "note": "残りはあぜの部分。値が低い県ほど、田の中であぜが占める割合が大きい。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003290724",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003290724"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2011,
    "to": 2020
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
  "isActive": true
};
