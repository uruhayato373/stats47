import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const worryConsultFamilyRate12plus: MetricConfig = {
  "key": "worry-consult-family-rate-12plus",
  "title": "悩みやストレスを家族に相談している人の割合",
  "subtitle": "12歳以上・悩みやストレスがある人",
  "description": "悩みやストレスがある12歳以上の人のうち、家族に相談している人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。相談先は当てはまるものをすべて選ぶ質問で、分母は悩みやストレスがある人 (相談状況が不詳の人を含む)。人数は千人単位の推計値。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041082",
    "cdCat03": "110",
    "cdCat04": "1",
    "cdTab": "3140",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041082"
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
