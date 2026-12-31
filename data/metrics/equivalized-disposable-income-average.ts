import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const equivalizedDisposableIncomeAverage: MetricConfig = {
  "key": "equivalized-disposable-income-average",
  "title": "世帯人数をならした一人当たりの手取り収入",
  "subtitle": "等価可処分所得の平均",
  "description": "全国家計構造調査で、世帯の年間可処分所得を世帯人数の平方根で割って調整した額（等価可処分所得）の平均。",
  "note": "OECDの新しい基準による。人数の違う世帯の暮らし向きを比べるための額で、実際の一人分の手取りではない。標本調査。",
  "unit": "千円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004056169",
    "cdTab": "85-2024",
    "cdCat01": "7",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004056169"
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
        "statsDataId": "0003440588",
        "cdTab": "85-2019",
        "cdCat01": "7",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003440588"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
