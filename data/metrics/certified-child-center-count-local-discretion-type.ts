import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const certifiedChildCenterCountLocalDiscretionType: MetricConfig = {
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "こども家庭庁が認定こども園の認定・認可の記録を集計した行政業務の資料で、統計調査を原典としないため",
  "key": "certified-child-center-count-local-discretion-type",
  "title": "認定こども園数",
  "subtitle": "地方裁量型",
  "unit": "園",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J2544",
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
    "colorScheme": "interpolateReds",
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
        "unit": "園/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "園/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
