import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const securitiesShareOfFinancialAssets: MetricConfig = {
  "key": "securities-share-of-financial-assets",
  "title": "貯蓄のうち株や投資信託などが占める割合",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、すべての世帯の金融資産残高の合計のうち、株式・投資信託・債券などの有価証券が占める割合。",
  "note": "1世帯当たりの平均額どうしを割った割合。調査した年の株価の水準に左右される。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056290",
    "cdTab": "04-2024",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "213"
      ],
      "denominatorCodes": [
        "21"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056290"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003440798",
        "cdTab": "04-2019",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "213"
          ],
          "denominatorCodes": [
            "21"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440798"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2019,
      2024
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
