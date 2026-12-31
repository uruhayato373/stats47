import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dailyStepsFemale20plus: MetricConfig = {
  "key": "daily-steps-female-20plus",
  "title": "女性の1日の平均歩数",
  "subtitle": "20歳以上",
  "description": "20歳以上の女性の1日当たりの歩数の平均値（年齢構成の違いをならした値）。",
  "note": "抽出した世帯の人を調べた国民健康・栄養調査の値。県による年齢構成の違いをならしてある（年齢調整）。",
  "unit": "歩",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234774",
    "cdCat01": "110",
    "cdCat02": "120",
    "displayName": "国民健康・栄養調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234774"
  },
  "denominator": "none",
  "surveyId": "national-health-nutrition-survey",
  "seriesEnd": {
    "lastYear": 2010,
    "reason": "e-Stat のデータベースに2010年より後の、この項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2010
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
