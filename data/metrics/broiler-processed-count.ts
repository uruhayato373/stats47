import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerProcessedCount: MetricConfig = {
  "key": "broiler-processed-count",
  "title": "ブロイラーの処理羽数",
  "description": "食鳥処理場で処理したブロイラーの羽数を、処理場がある県ごとに数えたもの。",
  "note": "育てた県ではなく処理した県に数える。",
  "unit": "千羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003368799",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003368799"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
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
