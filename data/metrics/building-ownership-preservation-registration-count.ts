import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const buildingOwnershipPreservationRegistrationCount: MetricConfig = {
  "key": "building-ownership-preservation-registration-count",
  "title": "建物の所有権保存登記の件数",
  "description": "建物について最初の所有権の登記をした件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209464",
    "cdTab": "100",
    "cdCat01": "120",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209464"
  },
  "denominator": "none",
  "surveyId": "registration-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
