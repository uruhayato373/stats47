import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedChildcareCenterCountPer100k05: MetricConfig = {
  "key": "certified-childcare-center-count-per-100k-0-5",
  "title": "認定こども園数",
  "subtitle": "0～5歳人口10万人当たり",
  "denominator": { "kind": "population", "per": 100000, "scope": "0～5歳" },
  "unit": "園",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010205",
    "cdCat01": "#E0110106",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2015,
    "to": 2024,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "認定こども園の認定・届出の件数を都道府県別に集計した行政集計であり、統計調査を原典としないため",
};
