import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const driverLicenseHoldersClass1Ordinary75plus: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2016, "reason": "社会・人口統計体系の第一種免許の中型・普通の項目は 2016 年までで、2017 年以降は準中型免許の新設に伴い車両総重量で区分した項目が続く" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "警察庁が運転免許の保有・交付の記録を集計した行政業務の統計で、統計調査を原典としないため",
  "key": "driver-license-holders-class1-ordinary-75plus",
  "title": "運転免許保有者数",
  "subtitle": "第一種免許・普通・75歳以上",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K350301",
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
    "colorScheme": "interpolateOranges",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
