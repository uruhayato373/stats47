import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dispatchedWorkerShareInformationCommunication: MetricConfig = {
  "key": "dispatched-worker-share-information-communication",
  "title": "情報通信業の現場で働く人に占める派遣社員の割合",
  "description": "経済センサス‐活動調査で、情報通信業の民営事業所で実際に働く人（事業従事者）のうち、他の会社から派遣されている人の割合。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003449699",
    "cdCat01": "G",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "145-2021"
      ],
      "denominatorCodes": [
        "148-2021"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003449699"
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
