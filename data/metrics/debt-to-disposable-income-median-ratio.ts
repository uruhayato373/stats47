import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const debtToDisposableIncomeMedianRatio: MetricConfig = {
  "key": "debt-to-disposable-income-median-ratio",
  "title": "手取り年収に対する借金の大きさ（中央値）",
  "subtitle": "借金のある世帯",
  "description": "全国家計構造調査で、負債のある世帯について、年間可処分所得に対する負債の割合を小さい順に並べた真ん中の値。",
  "note": "可処分所得はOECDの新しい基準による。住宅ローンを含む。標本調査。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003440741",
    "cdTab": "70-2019",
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
        "cdTab": "70-2024",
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
