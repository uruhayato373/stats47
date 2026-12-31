import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerFarmCountDistributionSurvey: MetricConfig = {
  "key": "broiler-farm-count-distribution-survey",
  "title": "ブロイラーの飼養戸数",
  "subtitle": "食鳥流通統計の調べ",
  "description": "肉用に育てる若鶏 (ブロイラー) を飼う飼養者の戸数。",
  "note": "畜産統計調査で調べる前の、食鳥流通統計の値。対象の決め方が違うので、畜産統計調査の戸数とはつなげて比べられない。値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001882625",
    "cdCat02": "001",
    "areaTables": "broiler-farms",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001882625"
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
    "from": 1992,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
