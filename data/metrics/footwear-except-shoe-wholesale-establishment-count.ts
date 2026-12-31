import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const footwearExceptShoeWholesaleEstablishmentCount: MetricConfig = {
  "key": "footwear-except-shoe-wholesale-establishment-count",
  "title": "靴以外の履物の卸売事業所の数",
  "description": "商業統計調査で、産業分類が「靴以外の履物卸売業」の事業所の数。",
  "note": "2014年の商業統計調査の産業の区分には、この業種の項目が無い。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014349",
    "cdCat01": "010010000",
    "cdCat02": "010000000",
    "cdCat03": "5026",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "2014年の商業統計調査から産業の区分が変わり、この業種の県別の値が無くなった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2007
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
