import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const looseLeafLettuceHarvestVolume: MetricConfig = {
  "key": "loose-leaf-lettuce-harvest-volume",
  "title": "玉にならないレタスの収穫量",
  "description": "地域特産野菜生産状況調査で、1年間に収穫された、玉にならない種類のレタス（非結球レタス）の重さ。",
  "note": "結球するレタスは含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003366206",
    "cdCat01": "003",
    "cdCat02": "002",
    "displayName": "地域特産野菜生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366206"
  },
  "denominator": "none",
  "surveyId": "regional-vegetable-production-survey",
  "seriesEnd": {
    "lastYear": 2012,
    "reason": "地域特産野菜生産状況調査で非結球レタスの県別の表があるのは2012年産まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2012,
    "to": 2012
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
