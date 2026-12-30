import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const touristFarmCount: MetricConfig = {
  "key": "tourist-farm-count",
  "title": "観光農園の数",
  "subtitle": "農業経営体",
  "description": "観光農園を営む農業経営体の数。",
  "note": "農林水産省「6次産業化総合調査」の値。標本調査からの推計で、回答が少ない県には地域の平均を使った推計が含まれる。経営体数は10単位で示されるため、同じ順位の県が多い。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038818",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "６次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038818"
  },
  "surveyId": "sixth-industry-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
        "unit": "経営体/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
