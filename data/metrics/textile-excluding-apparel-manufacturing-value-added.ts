import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const textileExcludingApparelManufacturingValueAdded: MetricConfig = {
  "key": "textile-excluding-apparel-manufacturing-value-added",
  "title": "繊維工業（衣服などを除く）の付加価値額",
  "subtitle": "2007年までの旧分類",
  "description": "繊維工業（衣服などを除く）の事業所が1年間に生み出した付加価値額 (従業者29人以下の事業所は粗付加価値額)。",
  "note": "2007年までの産業分類の区分で、2008年からの区分の値とはつなげられない。従業者4人以上の事業所が対象。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "070010000",
    "cdCat02": "11",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
  },
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007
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
      },
      {
        "type": "series",
        "metric": "textile-excluding-apparel-manufacturing-value-added-per-employee"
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
