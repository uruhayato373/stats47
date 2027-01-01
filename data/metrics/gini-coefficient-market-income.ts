import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const giniCoefficientMarketIncome: MetricConfig = {
  "key": "gini-coefficient-market-income",
  "title": "税や年金で調整する前の所得格差（市場所得のジニ係数）",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、世帯人数を調整した公的年金などの給付を受ける前、税などを払う前の市場所得の格差を表すジニ係数。1に近いほど差が大きい。",
  "note": "年金だけで暮らす高齢の世帯が多い県ほど大きく出やすい。標本調査。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056256",
    "cdTab": "25-2024",
    "cdCat01": "3",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056256"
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
        "statsDataId": "0003440743",
        "cdTab": "25-2019",
        "cdCat01": "4",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440743"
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
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 3
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
