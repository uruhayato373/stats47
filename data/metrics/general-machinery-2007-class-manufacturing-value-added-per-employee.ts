import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalMachinery2007ClassManufacturingValueAddedPerEmployee: MetricConfig = {
  "key": "general-machinery-2007-class-manufacturing-value-added-per-employee",
  "title": "一般機械器具製造業の従業者1人当たり付加価値額",
  "subtitle": "2007年までの旧分類",
  "description": "一般機械器具製造業の事業所の、従業者1人当たりの付加価値額 (付加価値生産性)。",
  "note": "従業者4人以上の事業所が対象。従業者29人以下の事業所は粗付加価値額で数える。2007年までの産業分類の区分。",
  "unit": "千円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003014160",
    "cdCat01": "070020000",
    "cdCat02": "26",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003014160"
  },
  "surveyId": "industrial-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "denominator": {
    "kind": "person",
    "per": 1,
    "scope": "従業者"
  },
  "groupKey": "general-machinery-2007-class-manufacturing-value-added",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
