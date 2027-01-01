import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const drinkingMilkTotalProduction: MetricConfig = {
  "key": "drinking-milk-total-production",
  "title": "飲用牛乳等の生産量",
  "description": "牛乳と、加工乳・成分調整牛乳を合わせた飲用牛乳等の生産量。",
  "note": "乳飲料は含まない。工場のある県に数える。値が無い県は、該当が無いか公表されていない。",
  "unit": "kL",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001879796",
    "cdCat02": "002",
    "areaTables": "milk-production",
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001879796"
  },
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat の県ごとの累年の表に、2018年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2018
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
