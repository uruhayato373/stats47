import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticViolenceHumanRightsViolationCaseCount: MetricConfig = {
  "key": "domestic-violence-human-rights-violation-case-count",
  "title": "家族間の暴力の人権侵犯事件の件数",
  "description": "夫婦や親子など家族の間の暴行・虐待の人権侵犯事件の件数。",
  "note": "2025年は区分が組み替えられたため含めない。法務局が人権侵犯の疑いがある事件として扱った件数。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003286661",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "170",
        "180",
        "190",
        "200",
        "210"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "人権侵犯事件統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003286661"
  },
  "denominator": "none",
  "surveyId": "human-rights-violation-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
