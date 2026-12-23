import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bambooShootProduction: MetricConfig = {
  "key": "bamboo-shoot-production",
  "title": "たけのこの生産量",
  "subtitle": "2024年",
  "description": "1年間に生産されたたけのこの重さ。",
  "note": "林野庁「特用林産基礎資料」の値。ねまがりたけは含まない。生産の報告がない県は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042782",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042782"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    "domain": { "mode": "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "special-forest-products-statistics",
  "isActive": true,
};
