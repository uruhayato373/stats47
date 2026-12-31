import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeScaleRetailLocationCount: MetricConfig = {
  "key": "large-scale-retail-location-count",
  "title": "大型商業施設の数",
  "description": "商業統計調査で、大規模小売店舗立地法の対象になる売場面積1,000㎡超の建物の数。",
  "note": "1つの建物に複数の店が入っていても1つと数える。",
  "unit": "店舗",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003152348",
    "cdCat01": "0172100",
    "cdCat02": "010000000",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003152348"
  },
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2014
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
        "unit": "店舗/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
