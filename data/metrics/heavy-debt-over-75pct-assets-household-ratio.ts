import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const heavyDebtOver75pctAssetsHouseholdRatio: MetricConfig = {
  "key": "heavy-debt-over-75pct-assets-household-ratio",
  "title": "借金が持っている資産の4分の3を超える世帯の割合",
  "subtitle": "借金のある世帯",
  "description": "全国家計構造調査で、負債のある世帯のうち、負債が貯蓄と住宅・宅地の合計の75%を超える世帯の割合。",
  "note": "住宅ローンを含む。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440741",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "69-2019"
      ],
      "denominatorCodes": [
        "67-2019"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003440741"
  },
  "supplementalSources": [
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004056255",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "69-2024"
          ],
          "denominatorCodes": [
            "67-2024"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004056255"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "national-household-survey",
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
    "colorScheme": "interpolateReds",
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
