import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const giniCoefficientHousingLandAssets: MetricConfig = {
  "key": "gini-coefficient-housing-land-assets",
  "title": "住宅・土地の資産格差（ジニ係数）",
  "subtitle": "単身世帯を含む",
  "description": "全国家計構造調査で、世帯人数を調整した住宅・宅地の資産額の偏りを表すジニ係数。1に近いほど差が大きい。",
  "note": "標本調査。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056201",
    "cdTab": "25-2024",
    "cdCat01": "5",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056201"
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
        "statsDataId": "0003440696",
        "cdTab": "25-2019",
        "cdCat01": "5",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440696"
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
