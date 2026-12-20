import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const grossPrefecturalProductAgricultureForestryFisheriesH23: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2018, "reason": "県民経済計算の平成23年基準の系列は 2018 年度までで、以後は平成27年基準に引き継がれた" },
  "key": "gross-prefectural-product-agriculture-forestry-fisheries-h23",
  "title": "県内総生産額",
  "subtitle": "農林水産業・平成23年基準",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C111201",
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
    "colorScheme": "interpolatePurples",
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
          "per": 1
        },
        "unit": "百万円/人",
        "decimalPlaces": 2
      }
    ]
  }
};
