import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const uplandRiceCropSituationIndex: MetricConfig = {
  "key": "upland-rice-crop-situation-index",
  "title": "陸稲の作況指数",
  "description": "その年の陸稲の10a当たり収量を、平年を100として表した指数。",
  "note": "100を下回ると平年より不作。値が無い県は、該当が無いか公表されていない。",
  "unit": "指数",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001999302",
    "cdCat02": "1003",
    "areaTables": "crop-harvest-upland-rice",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001999302"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat の県ごとの累年の表に、2005年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1958,
      1959,
      1960,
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
      1993,
      1994,
      1995,
      1996,
      1997,
      1998,
      2005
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
