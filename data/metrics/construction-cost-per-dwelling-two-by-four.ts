import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const constructionCostPerDwellingTwoByFour: MetricConfig = {
  "key": "construction-cost-per-dwelling-two-by-four",
  "title": "ツーバイフォー住宅1戸当たりの工事費予定額",
  "description": "着工したツーバイフォー工法の新設住宅の、1戸当たりの工事費予定額。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。着工の届け出に書かれた工事費の見込み額で、土地代は含まない。実際の費用とは異なる。",
  "unit": "万円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114626",
    "cdTab": "20",
    "cdCat01": "11",
    "cdCat02": "12",
    "cdCat03": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114626"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2011,
    "to": 2024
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
