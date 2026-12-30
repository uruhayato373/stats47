import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const freelanceMainJobRatio: MetricConfig = {
  "key": "freelance-main-job-ratio",
  "title": "働く人に占めるフリーランスの割合",
  "subtitle": "本業がフリーランスの人",
  "description": "有業者のうち、本業がフリーランスの人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。フリーランスは、実店舗を持たず人も雇わない自営業主や一人社長で、その仕事で収入を得る人。農林漁業の人と、副業だけがフリーランスの人は含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008480",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "S"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008480"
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
  "isActive": true,
};
