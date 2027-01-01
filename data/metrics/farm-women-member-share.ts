import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmWomenMemberShare: MetricConfig = {
  "key": "farm-women-member-share",
  "title": "農業経営体の世帯員や役員に占める女性の割合",
  "description": "農業経営体の世帯員・役員・構成員（経営主を含む）のうち、女性が占める割合。",
  "note": "2020年2月1日現在の調査。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926044",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "006"
      ],
      "denominatorCodes": [
        "002"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926044"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063404",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1006"
      ],
      "denominatorCodes": [
        "1002"
      ]
    },
    "areaTables": "agri-census-2020-24",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063404"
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
