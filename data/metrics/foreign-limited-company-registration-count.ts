import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignLimitedCompanyRegistrationCount: MetricConfig = {
  "key": "foreign-limited-company-registration-count",
  "title": "外国の有限会社の登記の件数",
  "description": "外国の法律でできた有限会社が日本で行った登記の1年間の件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。登記が1件も無い県は0。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003206253",
    "cdTab": "100",
    "cdCat01": "110",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003206253"
  },
  "denominator": "none",
  "surveyId": "registration-statistics",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "2006年5月に会社法が施行されて制度が変わり、2007年からは登記がほとんど無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006
    ]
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
    "isCalculated": false
  },
  "isActive": true
};
