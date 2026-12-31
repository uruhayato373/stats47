import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const prefectureCertifiedFarmerCount: MetricConfig = {
  "key": "prefecture-certified-farmer-count",
  "title": "都道府県が認定した認定農業者の数",
  "description": "複数の市町村にまたがって営農するなどで、都道府県が農業経営改善計画を認定した農業者の数。",
  "note": "市町村が認定した分と国の認定は含まない。3月末時点。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004049353",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業経営改善計画の営農類型別認定状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004049353"
  },
  "denominator": "none",
  "surveyId": "certified-farmer-status",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
