import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const neverMarriedRatioAge1564Female: MetricConfig = {
  "isActive": true,
  "key": "never-married-ratio-age-15-64-female",
  "title": "未婚者割合",
  "subtitle": "15～64歳・女性",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A161003",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003445237",
    "cdCat01": "0",
    "cdCat02": "2",
    "cdCat03": "1",
    "cdCat04": "R1",
    "cdTab": "2020_43",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445237"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
