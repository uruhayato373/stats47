import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const humanRightsConsultationVolunteerShare: MetricConfig = {
  "key": "human-rights-consultation-volunteer-share",
  "title": "人権相談を人権擁護委員が受けた割合",
  "description": "人権相談のうち、民間の人権擁護委員が相談所や自宅で受けたものの割合。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003286663",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120",
        "140",
        "150"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "人権侵犯事件統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003286663"
  },
  "denominator": "none",
  "surveyId": "human-rights-violation-statistics",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
