import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmHouseholdAverageSize: MetricConfig = {
  "key": "farm-household-average-size",
  "title": "販売農家の平均世帯人数",
  "description": "販売農家1戸当たりの世帯員の数。",
  "note": "販売農家は、経営耕地が30a以上か農産物の販売金額が年50万円以上の農家。",
  "unit": "人/戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003278858",
    "cdTab": "0370",
    "cdCat01": "100",
    "areaRemap": "single-prefecture-region",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003278858"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
    "to": 2005
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
