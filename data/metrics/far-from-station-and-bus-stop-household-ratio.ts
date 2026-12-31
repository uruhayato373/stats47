import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farFromStationAndBusStopHouseholdRatio: MetricConfig = {
  "key": "far-from-station-and-bus-stop-household-ratio",
  "title": "駅もバス停も遠い世帯の割合",
  "description": "主世帯のうち、住宅から駅まで1km以上あり、かつバス停まで500m以上ある世帯の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025593",
    "cdCat01": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "44",
        "54",
        "55"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025593"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
