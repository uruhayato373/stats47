import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dailyLifeAffectedRatePer10006plus: MetricConfig = {
  "key": "daily-life-affected-rate-per-1000-6plus",
  "title": "健康上の問題で日常生活に影響がある人の割合",
  "subtitle": "6歳以上・人口千人当たり",
  "description": "6歳以上の人口千人のうち、健康上の問題で起床・外出・仕事・家事・学業・運動などに影響がある人の数。",
  "note": "2022年の大規模調査の値。入院している人は含まない。年齢の構成の違いはならしていないので、高齢者の多い県で高くなりやすい。",
  "unit": "人口千対",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041081",
    "cdCat01": "110",
    "cdCat02": "120",
    "cdCat03": "1",
    "cdTab": "3360",
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041081"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "comprehensive-living-conditions-survey",
  "isActive": true,
};
