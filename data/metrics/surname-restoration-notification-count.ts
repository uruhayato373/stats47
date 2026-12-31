import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const surnameRestorationNotificationCount: MetricConfig = {
  "key": "surname-restoration-notification-count",
  "title": "配偶者の死後に旧姓へ戻る届出の件数",
  "description": "配偶者が亡くなった後に婚姻前の氏に戻る復氏届の件数。",
  "note": "市区町村の窓口で受け付けた届出の件数で、他の市区町村から送られた分は含まない。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324928",
    "cdCat01": "100",
    "cdCat02": "110",
    "cdCat03": "270",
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
