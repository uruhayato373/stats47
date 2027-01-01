import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmManagerUnder50Share: MetricConfig = {
  "key": "farm-manager-under-50-share",
  "title": "経営主が50歳未満の農業経営体の割合",
  "description": "農業経営体のうち、経営主が15〜49歳のものの割合。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926043",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926043"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072863",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1002",
        "1003",
        "1004",
        "1005",
        "1006",
        "1007",
        "1008"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-23",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072863"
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
