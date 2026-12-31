import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fineExecutionAmount: MetricConfig = {
  "key": "fine-execution-amount",
  "title": "罰金の金額",
  "description": "その年度に新しく執行の対象になった罰金の合計額。",
  "note": "地方検察庁の管内(区検察庁を含む)ごとの数で、北海道は4つの管区の合計。事件を扱った検察庁で数えるため、被疑者の住所や事件が起きた場所と同じとは限らない。高等検察庁が扱った分は含まない。",
  "unit": "百万円",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003313544",
    "valueScale": 0.001,
    "cdTab": "110",
    "cdCat01": "120",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "検察統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003313544"
  },
  "denominator": "none",
  "surveyId": "prosecution-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
