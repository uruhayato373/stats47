import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmGuesthouseSales: MetricConfig = {
  "key": "farm-guesthouse-sales",
  "title": "農家民宿の売上",
  "subtitle": "農業経営体",
  "description": "農業経営体が営む農家民宿の1年間の売上金額。",
  "note": "農林水産省「6次産業化総合調査」の値。標本調査からの推計で、回答が少ない県には地域の平均を使った推計が含まれる。調査対象が特定されるため公表されない茨城と神奈川は、順位に含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038820",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "６次産業化総合調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038820"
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
    "conversionFactor": 0.01,
    "decimalPlaces": 2,
    "displayUnit": "億円"
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
