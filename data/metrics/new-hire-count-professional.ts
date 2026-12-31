import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newHireCountProfessional: MetricConfig = {
  "key": "new-hire-count-professional",
  "title": "学術研究・専門・技術サービス業に就職・転職した人の数",
  "description": "1年間に学術研究・専門・技術サービス業の事業所に入った常用労働者の数。",
  "note": "常用労働者が5人以上の事業所の抽出調査の推計値で、事業所がある都道府県で数える。県ごとの値は年による変動が大きい。",
  "unit": "千人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003376330",
    "cdCat01": "000L",
    "cdCat02": "100",
    "displayName": "雇用動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003376330"
  },
  "denominator": "none",
  "surveyId": "employment-trends-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2021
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
