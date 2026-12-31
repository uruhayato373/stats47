import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmNonFamilySuccessorShare: MetricConfig = {
  "key": "farm-non-family-successor-share",
  "title": "親族以外に農業を継がせる予定の経営体の割合",
  "description": "農業経営体のうち、5年以内の後継者として親族でない人（経営内部か外部の人材）を確保しているものの割合。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926067",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "004",
        "005"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926067"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072876",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1004",
        "1005"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-36",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072876"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
