import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newOwnerOccupiedSaleHousingStartsFloorArea: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2007, "reason": "社会・人口統計体系に収録された建築統計年報の構造別の項目は 2007 年度までで終わっている" },
  "key": "new-owner-occupied-sale-housing-starts-floor-area",
  "title": "着工新設持家・分譲住宅床面積",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "cdCat01": "H2610",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
