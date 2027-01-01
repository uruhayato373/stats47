import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const limitedLiabilityIntermediateCorporationEstablishmentCount: MetricConfig = {
  "key": "limited-liability-intermediate-corporation-establishment-count",
  "title": "有限責任中間法人の設立登記の件数",
  "description": "「有限責任中間法人」を新しく設立した登記の1年間の件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。登記が1件も無い県は0。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003206257",
    "cdTab": "100",
    "cdCat01": "100",
    "cdCat02": "120",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003206257"
  },
  "denominator": "none",
  "surveyId": "registration-statistics",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "2008年12月に法人の制度が変わり、この種類の法人を新しく作れなくなった"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008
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
