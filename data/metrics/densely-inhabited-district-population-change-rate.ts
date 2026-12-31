import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const denselyInhabitedDistrictPopulationChangeRate: MetricConfig = {
  "key": "densely-inhabited-district-population-change-rate",
  "title": "人口集中地区の人口増減率",
  "description": "市街地にあたる人口集中地区に住む人口の、5年前の調査からの増減率。",
  "note": "人口集中地区の範囲は調査ごとに設定し直されるため、同じ区域の人口の増減とは限らない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065883",
    "cdTab": "2025_35",
    "cdCat01": "0000A",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065883"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
