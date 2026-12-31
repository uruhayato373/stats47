import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const domesticTradeContainerThroughput: MetricConfig = {
  "key": "domestic-trade-container-throughput",
  "title": "国内輸送のコンテナ取扱個数",
  "description": "県内の港で取り扱った国内の港との間のコンテナ（移出と移入）の個数。",
  "note": "港湾調査の対象となる港の値を都道府県ごとに合計したもの。対象の港が無い県は値が無い。20フィートコンテナに換算した個数。",
  "unit": "TEU",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0003130688",
    "cdCat02": "100",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "130",
        "140"
      ]
    },
    "displayName": "港湾調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003130688"
  },
  "denominator": "none",
  "surveyId": "port-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2005,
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
        "unit": "TEU/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
