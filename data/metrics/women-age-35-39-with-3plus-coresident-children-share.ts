import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const womenAge3539With3plusCoresidentChildrenShare: MetricConfig = {
  "key": "women-age-35-39-with-3plus-coresident-children-share",
  "title": "子供3人以上と暮らす30代後半の女性の割合",
  "description": "35〜39歳の女性のうち、同じ世帯に20歳以下の自分の子が3人以上いる人の割合。",
  "note": "一般世帯の日本人女性が対象。同じ世帯にいる20歳以下の自分の子を数え、別に暮らす子は含まない。未婚の女性も分母に含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450627",
    "cdCat02": "0",
    "cdCat03": "05",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "4",
        "5"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450627"
  },
  "denominator": "none",
  "surveyId": "census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
