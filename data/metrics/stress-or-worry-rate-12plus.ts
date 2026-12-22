import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stressOrWorryRate12plus: MetricConfig = {
  "key": "stress-or-worry-rate-12plus",
  "title": "悩みやストレスがある人の割合",
  "subtitle": "12歳以上",
  "description": "12歳以上のうち、日常生活で悩みやストレスがあると答えた人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。回答が不詳の人を含む総数に対する割合で、年齢の構成の違いはならしていない。人数は千人単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041066",
    "cdCat01": "110",
    "cdCat03": "110",
    "cdCat04": "1",
    "cdTab": "3130",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041066"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "comprehensive-living-conditions-survey",
  "isActive": true,
};
