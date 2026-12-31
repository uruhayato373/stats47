import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyWithMarriedChildHouseholdRatio: MetricConfig = {
  "key": "elderly-with-married-child-household-ratio",
  "title": "高齢者が子の夫婦と暮らす世帯の割合",
  "subtitle": "65歳以上がいる世帯のうち",
  "description": "65歳以上の人がいる世帯のうち、息子夫婦か娘夫婦が一緒に住んでいる世帯の割合。",
  "note": "数えるのは65歳未満の世帯員がいる3人以上の世帯。子の夫婦の片方だけが同居する場合は含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065973",
    "cdTab": "2025_16",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "2221",
        "2222"
      ],
      "denominatorCodes": [
        "2"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065973"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445173",
        "cdTab": "2020_16",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "2221",
            "2222"
          ],
          "denominatorCodes": [
            "2"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445173"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2025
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
