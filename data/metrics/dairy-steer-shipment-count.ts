import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairySteerShipmentCount: MetricConfig = {
  "key": "dairy-steer-shipment-count",
  "title": "乳用おす牛の出荷頭数",
  "description": "と畜場に出荷された、肉用に太らせた乳用種のおすの成牛を、出荷した県ごとに数えた頭数。",
  "note": "と畜した県ではなく出荷した県に数える。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001882091",
    "cdCat02": "010",
    "areaTables": "livestock-shipments",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001882091"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat の県ごとの累年の表に、2009年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2009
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
