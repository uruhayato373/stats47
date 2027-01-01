import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const naturalGrowthForestArea: MetricConfig = {
  "key": "natural-growth-forest-area",
  "title": "自然の力で育つ天然生林の面積",
  "description": "主に自然の力で育つ天然生林の面積。",
  "note": "森林計画の対象の現況森林面積。2005年は市区町村への調査の値。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279493",
    "areaRemap": "single-prefecture-region",
    "cdTab": "0050",
    "cdCat01": "130",
    "cdCat02": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279493"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066468",
        "cdCat01": "1021",
        "cdCat02": "1016",
        "areaTables": "forest-resources-2022",
        "displayName": "森林資源の現況",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066468"
      },
      "reason": "主出典の農林業センサスは2005年で終わる。同じ森林計画の対象の森林を、同じ項目で載せた林野庁の表から補う (47県で水準のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2005, 2022]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
