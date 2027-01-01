import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ageAdjustedMortalityFemale: MetricConfig = {
  "key": "age-adjusted-mortality-female",
  "title": "年齢構成の差をならした死亡率",
  "subtitle": "女性・人口10万人当たり",
  "description": "女性の年齢調整死亡率。どの県も同じ年齢構成だったとして計算し、高齢者の多い県と少ない県を同じ条件で比べる。",
  "note": "2015年(平成27年)の日本人の年齢構成を基準にした値。5年ごとの集計。",
  "unit": "人口10万対",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A424012",
    "displayName": "社会・人口統計体系",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000010101"
  },
  "denominator": "none",
  "surveyId": "age-adjusted-mortality-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [1980, 1985, 1990, 1995, 2000, 2005, 2010, 2015, 2020]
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
