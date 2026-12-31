import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const teacherInappropriateGuidanceHumanRightsConsultationCount: MetricConfig = {
  "key": "teacher-inappropriate-guidance-human-rights-consultation-count",
  "title": "教員の不適切な指導の人権相談件数",
  "description": "学校での不適切な指導に関する人権相談の件数。",
  "note": "法務局と人権擁護委員が受けた相談の件数。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003286662",
    "cdCat01": "1370",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "人権侵犯事件統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003286662"
  },
  "denominator": "none",
  "surveyId": "human-rights-violation-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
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
