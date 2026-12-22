import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleFatherHouseholds: MetricConfig = {
  "key": "single-father-households",
  "title": "父子世帯数",
  "subtitle": "総数",
  "unit": "世帯",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A8501",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
    ],
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "世帯/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "世帯/100km²",
        "decimalPlaces": 2,
      },
      {
        "type": "series",
        "metric": "single-father-households-age-15-24",
        "label": "15〜24歳",
      },
      {
        "type": "series",
        "metric": "single-father-households-age-25-34",
        "label": "25〜34歳",
      },
      {
        "type": "series",
        "metric": "single-father-households-age-35-44",
        "label": "35〜44歳",
      },
      {
        "type": "series",
        "metric": "single-father-households-age-45-54",
        "label": "45〜54歳",
      },
      {
        "type": "series",
        "metric": "single-father-households-age-55plus",
        "label": "55歳以上",
      },
    ],
  },
  "isActive": true,
};
