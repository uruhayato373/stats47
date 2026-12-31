import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marketMilkShippedOutVolume: MetricConfig = {
  "key": "market-milk-shipped-out-volume",
  "title": "飲用牛乳の県外への出荷量",
  "description": "県内の工場で作った飲用牛乳(牛乳・加工乳・成分調整牛乳)を、ほかの都道府県へ出荷した量。",
  "note": "飲むための牛乳類が対象で、生乳は含まない。",
  "unit": "kl",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003283384",
    "cdTab": "140",
    "cdCat01": "100",
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003283384"
  },
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1996,
    "to": 2017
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
