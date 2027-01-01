import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forageOatYieldPer10a: MetricConfig = {
  "key": "forage-oat-yield-per-10a",
  "title": "青刈りえん麦の10a当たり収量",
  "description": "青いうちに刈り取るえん麦の、10a当たりの収量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002000142",
    "cdCat02": "1002",
    "areaTables": "crop-harvest-forage-oat",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002000142"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1997,
    "reason": "e-Stat の県ごとの累年の表に、1997年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1970,
      1971,
      1972,
      1973,
      1974,
      1975,
      1976,
      1977,
      1978,
      1981,
      1984,
      1987,
      1990,
      1994,
      1997
    ]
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
