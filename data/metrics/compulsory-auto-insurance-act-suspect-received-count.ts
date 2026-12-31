import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const compulsoryAutoInsuranceActSuspectReceivedCount: MetricConfig = {
  "key": "compulsory-auto-insurance-act-suspect-received-count",
  "title": "自賠責保険の法律違反で検察が受理した人員",
  "description": "検察庁が新たに受理した自動車損害賠償保障法違反の被疑者の人員。",
  "note": "自動車の過失運転致死傷等と道路交通法違反などの事件は含まない。地方検察庁の管内(区検察庁を含む)ごとの数で、北海道は4つの管区の合計。事件を扱った検察庁で数えるため、被疑者の住所や事件が起きた場所と同じとは限らない。",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003283323",
    "cdCat01": "110",
    "cdCat02": "1630",
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "検察統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003283323"
  },
  "denominator": "none",
  "surveyId": "prosecution-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
