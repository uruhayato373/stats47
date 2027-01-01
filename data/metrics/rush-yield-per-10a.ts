import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rushYieldPer10a: MetricConfig = {
  "key": "rush-yield-per-10a",
  "title": "い草の10a当たり収量",
  "description": "畳表の材料にするい草の、10a当たりの収量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002000553",
    "cdCat02": "1002",
    "areaTables": "crop-harvest-rush",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002000553"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1961,
    "reason": "e-Stat の県ごとの累年の表に、1961年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1958,
    "to": 1961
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
