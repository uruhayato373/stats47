import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmCorporationOfficerAverageAge: MetricConfig = {
  "key": "farm-corporation-officer-average-age",
  "title": "農業に年60日以上働く団体経営体の役員の平均年齢",
  "description": "法人などの団体で営む農業経営体で、農業に年60日以上従事した役員・構成員（経営主を含む）の平均年齢。",
  "note": "2020年2月1日現在の調査。",
  "unit": "歳",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926082",
    "cdCat02": "004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926082"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063426",
    "cdCat02": "1001",
    "areaTables": "agri-census-2020-46",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063426"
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
