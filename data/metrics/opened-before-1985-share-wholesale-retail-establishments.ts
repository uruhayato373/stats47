import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const openedBefore1985ShareWholesaleRetailEstablishments: MetricConfig = {
  "key": "opened-before-1985-share-wholesale-retail-establishments",
  "title": "古くから続く卸売業・小売業の事業所の割合",
  "description": "経済センサス‐活動調査で、卸売業・小売業の民営事業所のうち1984年以前に開設した事業所の割合。",
  "note": "開設時期が分からない事業所も分母に含む。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005655",
    "cdTab": "102-2021",
    "cdCat01": "I",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "01"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005655"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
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
