import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerVoluntarySelfDevelopmentRate: MetricConfig = {
  "key": "worker-voluntary-self-development-rate",
  "title": "自分から学び直しや自己啓発をした人の割合",
  "subtitle": "有業者のうち・過去1年間",
  "description": "有業者のうち、調査前の1年間に自発的に職業訓練・自己啓発 (講座の受講、勉強会、自学・自習など) をした人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。分母は実施の有無が分かる有業者 (不詳を除く)。勤め先と自発の両方をした人はそれぞれに数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008534",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat03": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "1",
        "2"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008534"
  },
  "denominator": "none",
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
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
