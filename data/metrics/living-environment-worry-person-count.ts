import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livingEnvironmentWorryPersonCount: MetricConfig = {
  "key": "living-environment-worry-person-count",
  "title": "住まいや生活の環境の悩みやストレスがある人の数",
  "description": "12歳以上で、住まいや生活の環境を悩みやストレスの原因にあげた人の推計数。",
  "note": "2022年の大規模調査の値。入院している人は含まない。抽出調査で、人数は千人単位の推計値。原因は複数回答。",
  "unit": "千人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041066",
    "cdTab": "3130",
    "cdCat01": "305",
    "cdCat02": "130",
    "cdCat03": "110",
    "cdCat04": "1",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041066"
  },
  "denominator": "none",
  "surveyId": "comprehensive-living-conditions-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
