import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const corporateGroupSubsidiaryCount: MetricConfig = {
  "key": "corporate-group-subsidiary-count",
  "title": "企業グループの子会社の数",
  "description": "その都道府県に本社がある親会社が持つ子会社の数。",
  "note": "子会社のある場所ではなく、親会社の本社がある都道府県で数える。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041582",
    "cdCat01": "001",
    "cdCat02": "001",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041582"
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
