import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wifeEmploymentRateYoungestChild614: MetricConfig = {
  "key": "wife-employment-rate-youngest-child-6-14",
  "title": "小中学生の子がいる妻のうち働いている人の割合",
  "description": "末の子が6〜14歳の「夫婦と子ども」世帯のうち、妻が働いている世帯の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。祖父母などと同居する世帯は含まない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008609",
    "cdTab": "003-2022",
    "cdCat02": "32",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008609"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003223031",
        "cdTab": "003-2017",
        "cdCat02": "32",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "1"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003223031"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2022
    ]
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
