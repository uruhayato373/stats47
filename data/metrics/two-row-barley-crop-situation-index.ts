import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const twoRowBarleyCropSituationIndex: MetricConfig = {
  "key": "two-row-barley-crop-situation-index",
  "title": "二条大麦の作況指数",
  "description": "その年の二条大麦の10a当たり収量を、平年を100として表した指数。",
  "note": "100を下回ると平年より不作。値が無い県は、該当が無いか公表されていない。",
  "unit": "指数",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001999573",
    "cdCat02": "1004",
    "areaTables": "crop-harvest-two-row-barley",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001999573"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat の県ごとの累年の表に、2006年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1961,
      1962,
      1963,
      1964,
      1965,
      1966,
      1967,
      1968,
      1969,
      1970,
      1971,
      1972,
      2005,
      2006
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
