import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roomsPerHouseholdOrdinaryHouseholdsInNonDwellingBuilding: MetricConfig = {
  "isActive": true,
  "key": "rooms-per-household-ordinary-households-in-non-dwelling-building",
  "title": "1世帯当たり居住室数",
  "subtitle": "住宅以外の建物に居住の普通世帯",
  "denominator": { "kind": "household", "per": 1 },
  "unit": "室",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H3513",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
