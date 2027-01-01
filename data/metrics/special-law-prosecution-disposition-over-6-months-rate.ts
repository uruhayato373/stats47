import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const specialLawProsecutionDispositionOver6MonthsRate: MetricConfig = {
  "key": "special-law-prosecution-disposition-over-6-months-rate",
  "title": "特別法犯の処理に検察で6か月を超えてかかった人の割合",
  "description": "検察庁が処理を終えた特別法犯の被疑者のうち、事件を受理してから処理するまでに6か月を超えてかかった人の割合。",
  "note": "特別法犯だけの割合で、刑法犯と、道路交通法違反などの事件は含まない。地方検察庁の管内(区検察庁を含む)ごとの数で、北海道は4つの管区の合計。事件を扱った検察庁で数えるため、被疑者の住所や事件が起きた場所と同じとは限らない。高等検察庁が扱った分は含まない。",
  "unit": "％",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003274082",
    "cdCat02": "1320",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "160",
        "170",
        "180"
      ],
      "denominatorCodes": [
        "110",
        "120",
        "130",
        "140",
        "150",
        "160",
        "170",
        "180"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "検察統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003274082"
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
