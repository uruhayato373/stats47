import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marketMilkShippedInVolume: MetricConfig = {
  "key": "market-milk-shipped-in-volume",
  "title": "飲用牛乳の県外からの入荷量",
  "description": "ほかの都道府県の工場から入ってきた飲用牛乳(牛乳・加工乳・成分調整牛乳)の量。",
  "note": "飲むための牛乳類が対象で、生乳は含まない。",
  "unit": "kl",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003283384",
    "cdTab": "140",
    "cdCat01": "110",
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
