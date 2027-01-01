import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const persimmonOrchardArea: MetricConfig = {
  "key": "persimmon-orchard-area",
  "title": "柿の栽培面積",
  "subtitle": "毎年の耕地及び作付面積統計",
  "description": "柿の木を植えている園地の面積。実がなる前の若い木の分も含む。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883662",
    "cdCat02": "010",
    "areaTables": "fruit-orchard-area",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883662"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat の県ごとの累年の表に、2016年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1956,
    "to": 2016
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
