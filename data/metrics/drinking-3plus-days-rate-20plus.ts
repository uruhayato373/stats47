import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const drinking3plusDaysRate20plus: MetricConfig = {
  "key": "drinking-3plus-days-rate-20plus",
  "title": "週に3日以上お酒を飲む人の割合",
  "subtitle": "20歳以上",
  "description": "20歳以上のうち、週に3日以上お酒を飲む人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。回答が不詳の人を含む総数に対する割合で、年齢の構成の違いはならしていない。人数は千人単位の推計値。飲む量は問わない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041069",
    "cdCat02": "110",
    "cdCat03": "1",
    "cdTab": "3170",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120",
        "130",
        "140"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041069"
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
