import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const henEggArrivalVolume: MetricConfig = {
  "key": "hen-egg-arrival-volume",
  "title": "鶏卵の入荷量",
  "description": "県内の集荷や販売の業者などに入った鶏卵の量。",
  "note": "生産した県ではなく、入荷した県に数える。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003368802",
    "cdTab": "240",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003368802"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "鶏卵流通統計調査の県別の入荷量の値があるのは2014年まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 2014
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
