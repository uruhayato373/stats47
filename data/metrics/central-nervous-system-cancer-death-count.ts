import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const centralNervousSystemCancerDeathCount: MetricConfig = {
  "key": "central-nervous-system-cancer-death-count",
  "title": "脳などの中枢神経のがんによる死亡者数",
  "description": "人口動態調査の死因簡単分類で、死因が「中枢神経系の悪性新生物」に分類された人の数。",
  "note": "亡くなった人の住所がある都道府県で数えた日本人の実数。年齢構成の違いは調整していない。良性の腫瘍は含まない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701",
    "cdCat02": "02117"
  },
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "人/10万人",
        "decimalPlaces": 2
      }
    ]
  },
  "isActive": true,
};
