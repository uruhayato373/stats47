import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalityAcquisitionNotificationCount: MetricConfig = {
  "key": "nationality-acquisition-notification-count",
  "title": "国籍取得の届出件数",
  "description": "届出によって日本国籍を取得した人の戸籍の届出件数。",
  "note": "市区町村の窓口で受け付けた届出の件数で、他の市区町村から送られた分は含まない。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。在外公館に出された届出は含まない。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324928",
    "cdCat01": "100",
    "cdCat02": "110",
    "cdCat03": "320",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "戸籍統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324928"
  },
  "denominator": "none",
  "surveyId": "family-register-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
  },
  "yearFormat": "fiscal",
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
