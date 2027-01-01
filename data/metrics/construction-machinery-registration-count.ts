import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionMachineryRegistrationCount: MetricConfig = {
  "key": "construction-machinery-registration-count",
  "title": "建設機械の登記の件数",
  "description": "ショベルカーなど建設機械の登記の1年間の件数。",
  "note": "法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。登記が1件も無い県は0。",
  "unit": "件",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003209502",
    "cdTab": "100",
    "cdCat01": "100",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "登記統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003209502"
  },
  "denominator": "none",
  "surveyId": "registration-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024,
      2025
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
