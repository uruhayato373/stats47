import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newlyMergedCompanyCount: MetricConfig = {
  "key": "newly-merged-company-count",
  "title": "新設合併でできた企業の数",
  "description": "2001年の時点で、新設合併によって成立した企業の数。",
  "note": "企業の本社がある都道府県で数える。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041527",
    "cdCat01": "001",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041527"
  },
  "denominator": "none",
  "surveyId": "establishment-enterprise-census-survey",
  "seriesEnd": {
    "lastYear": 2001,
    "reason": "e-Stat のデータベースに、2001年より後の同じ集計の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [2001]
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
