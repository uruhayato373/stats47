import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lifelongLearningCenterCount: MetricConfig = {
  "key": "lifelong-learning-center-count",
  "title": "生涯学習センターの数",
  "description": "生涯学習センターの施設数。",
  "note": "生涯学習センターが対象。調査年の10月1日現在の状況。",
  "unit": "施設",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003349062",
    "cdCat01": "011",
    "cdCat02": "010",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003349062"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080082",
        "cdCat02": "011",
        "cdCat01": "010",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080082"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021455",
        "cdCat02": "010",
        "cdCat01": "010",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021455"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "施設/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
