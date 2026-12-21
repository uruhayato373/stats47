import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const serviceIndustrySalesOtherServices: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2017, "reason": "社会・人口統計体系に収録されたサービス産業動向調査(拡大調査)の売上高は 2017 年までで終わっている" },
  "key": "service-industry-sales-other-services",
  "title": "サービス産業の売上高",
  "subtitle": "サービス業（他に分類されないもの）",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C630108",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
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
