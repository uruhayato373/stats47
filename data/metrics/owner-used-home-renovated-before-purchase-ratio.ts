import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ownerUsedHomeRenovatedBeforePurchaseRatio: MetricConfig = {
  "key": "owner-used-home-renovated-before-purchase-ratio",
  "title": "中古住宅の持ち家のうちリフォーム済みを買った割合",
  "description": "住宅・土地統計調査の中古住宅を買って取得した持ち家のうち、リフォームされた後の住宅を買ったものの割合。",
  "note": "標本調査の推計値。買った人が入居後に自分でしたリフォームは、ここには含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021464",
    "cdCat01": "0",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "22"
      ],
      "denominatorCodes": [
        "21",
        "22"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021464"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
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
