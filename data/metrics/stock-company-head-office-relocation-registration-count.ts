import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const stockCompanyHeadOfficeRelocationRegistrationCount: MetricConfig = {
  "key": "stock-company-head-office-relocation-registration-count",
  "title": "株式会社の本店や支店の移転登記の件数",
  "description": "株式会社の本店の所在地で登記した、本店または支店の移転の件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。会社の本店の所在地で数える。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003206213",
    "cdCat01": "100",
    "cdCat02": "180",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003206213"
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
