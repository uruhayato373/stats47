import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const openedBefore1985ShareAccommodationFoodEstablishments: MetricConfig = {
  "key": "opened-before-1985-share-accommodation-food-establishments",
  "title": "古くから続く宿泊業・飲食サービス業の事業所の割合",
  "description": "経済センサス‐活動調査で、宿泊業・飲食サービス業の民営事業所のうち1984年以前に開設した事業所の割合。",
  "note": "開設時期が分からない事業所も分母に含む。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005655",
    "cdTab": "102-2021",
    "cdCat01": "M",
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
  "entities": ["prefecture", "city"],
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
