import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soloSelfEmployedAverageAge: MetricConfig = {
  "key": "solo-self-employed-average-age",
  "title": "一人で事業をする自営業主の平均年齢",
  "description": "従業上の地位が「雇人のない業主」の就業者の平均年齢。",
  "note": "住んでいる県で数える。年齢が不詳の人は除いて計算している。",
  "unit": "歳",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450617",
    "cdTab": "2020_38",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "4",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450617"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
