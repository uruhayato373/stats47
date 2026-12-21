import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentialBuildingStartsConcreteBlock: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2007, "reason": "社会・人口統計体系に収録された建築統計年報の構造別の項目は 2007 年度までで終わっている" },
  "key": "residential-building-starts-concrete-block",
  "title": "コンクリートブロック造の着工居住用建築物数",
  "unit": "棟",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H1705",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "棟/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "棟/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
