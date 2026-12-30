import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nursingCareJobLeaverCount: MetricConfig = {
  "key": "nursing-care-job-leaver-count",
  "title": "介護・看護を理由に仕事を辞めた人数",
  "subtitle": "過去5年の合計",
  "description": "調査前の約5年間に前の仕事を辞めた人 (転職して働いている人と、今は働いていない人)のうち、離職理由が「介護・看護のため」の人の数。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。2017年10月以降の離職の合計で、1年間の人数ではない。辞めた当時ではなく、今住んでいる都道府県で数える。",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008546",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "cdCat05": "10",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008546"
  },
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
