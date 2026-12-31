import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const konjacPotatoHarvestedArea: MetricConfig = {
  "key": "konjac-potato-harvested-area",
  "title": "こんにゃくいもの収穫面積",
  "description": "栽培しているこんにゃくいものうち、その年に収穫した面積。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002000500",
    "cdCat02": "1002",
    "areaTables": "crop-harvest-konjac",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002000500"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat の県ごとの累年の表に、2018年より後の比べられる値が無い"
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
      1968,
      1969,
      1970,
      1994,
      1997,
      2000,
      2003,
      2006,
      2009,
      2012,
      2015,
      2018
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
