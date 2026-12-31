import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const maleObesityRateAge2069: MetricConfig = {
  "key": "male-obesity-rate-age-20-69",
  "title": "肥満の男性の割合",
  "subtitle": "20〜69歳",
  "description": "20〜69歳の男性のうち、BMIが25以上の人の割合（年齢構成の違いをならした値）。",
  "note": "抽出した世帯の人を調べた国民健康・栄養調査の値。県による年齢構成の違いをならしてある（年齢調整）。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003234776",
    "cdCat01": "110",
    "displayName": "国民健康・栄養調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003234776"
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
    "colorScheme": "interpolateReds",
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
