import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beefCattleHoldings: MetricConfig = {
  "key": "beef-cattle-holdings",
  "title": "肉用牛飼養戸数",
  "description": "肉用を目的とする牛を飼養する飼養者の戸数。",
  "note": "2025年2月1日現在。肉用の牛を飼う戸数で、乳用牛だけを飼う戸数は含まない。丸めにより全国値と47県合計は一致しない場合がある。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004047183",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004047183"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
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
  "isActive": true,
};
