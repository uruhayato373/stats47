import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newlyOpenedShareProfessionalTechnicalEstablishments: MetricConfig = {
  "key": "newly-opened-share-professional-technical-establishments",
  "title": "学術研究・専門・技術サービス業の事業所のうち新しくできた事業所の割合",
  "description": "経済センサス‐活動調査で、学術研究・専門・技術サービス業の民営事業所のうち前回の調査の後に新しくできた事業所の割合。",
  "note": "2021年の調査の値で、2016年の調査の後にできた事業所を新しい事業所とする。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004005659",
    "cdTab": "102-2021",
    "cdCat01": "L",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004005659"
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
