import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingProductionValue4plus: MetricConfig = {
  "key": "manufacturing-production-value-4plus",
  "title": "製造業の生産額",
  "subtitle": "従業者4人以上の事業所",
  "description": "経済センサス‐活動調査による、製造業の事業所の1年間の生産額 (従業者9人以下の事業所は出荷額)。",
  "note": "従業者4人以上の事業所の値。従業者9人以下の事業所は出荷額で数えるので、従業者30人以上を対象にした生産額の指標とは比べられない。2011年の1年間の値。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389798",
    "cdTab": "9740",
    "cdCat01": "1750",
    "areaAxis": {
      "axis": "area",
      "scheme": "name",
      "yearOffset": -1
    },
    "valueScale": 0.01,
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389798"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011
    ]
  },
  "yearFormat": "calendar",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
