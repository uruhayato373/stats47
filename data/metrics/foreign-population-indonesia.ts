import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignPopulationIndonesia: MetricConfig = {
  "key": "foreign-population-indonesia",
  "title": "外国人人口",
  "subtitle": "インドネシア",
  "description": "国勢調査で国籍がインドネシアの人の数です。",
  "note": "国籍が分からない人は含みません。",
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445246",
    "cdCat01": "0",
    "cdCat02": "105",
    "cdCat03": "00",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445246"
  },
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
