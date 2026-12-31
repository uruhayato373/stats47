import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const imprisonmentSuspendedSentenceRate: MetricConfig = {
  "key": "imprisonment-suspended-sentence-rate",
  "title": "懲役刑に執行猶予が付いた割合",
  "description": "第一審で懲役が確定した人員のうち、刑の全部に執行猶予が付いた人の割合。",
  "note": "地方裁判所の管内(簡易裁判所を含む)ごとの第一審の数で、北海道は4つの管内の合計。判決を出した裁判所で数えるため、本人の住所や事件が起きた場所と同じとは限らない。",
  "unit": "％",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003274120",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "250"
      ],
      "denominatorCodes": [
        "120"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "検察統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003274120"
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
