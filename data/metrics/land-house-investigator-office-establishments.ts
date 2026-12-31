import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const landHouseInvestigatorOfficeEstablishments: MetricConfig = {
  "key": "land-house-investigator-office-establishments",
  "title": "土地家屋調査士事務所の数",
  "description": "経済センサス‐活動調査で、主な事業が「土地家屋調査士事務所」の民営事業所の数。",
  "note": "サービスの事業収入を調べた民営事業所が対象で、主な事業がこの業種の事業所を数える。全産業の集計より事業所数は少し少ない。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003270",
    "cdTab": "301-2021",
    "cdCat01": "72K",
    "cdCat02": "0",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003270"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
