import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const urbanizationPromotionAreaRuralSettlementShare: MetricConfig = {
  "key": "urbanization-promotion-area-rural-settlement-share",
  "title": "市街化区域にある農業集落の割合",
  "description": "都市計画で市街地を広げる区域 (市街化区域) にかかる農業集落の割合。",
  "note": "農業集落 (農家が協力して生活や生産をしてきた地域のまとまり) を単位にした調査の値。指定の範囲は調査の時点のもの。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931585",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "002"
      ],
      "denominatorCodes": [
        "001",
        "015"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931585"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
