import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regionalCooperationPharmacyRate: MetricConfig = {
  "key": "regional-cooperation-pharmacy-rate",
  "title": "地域連携薬局の割合",
  "description": "薬局のうち、地域連携薬局の割合。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066885",
    "cdTab": "1430",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "140"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066885"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
  "isActive": true,
};
