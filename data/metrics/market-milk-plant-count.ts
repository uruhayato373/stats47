import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marketMilkPlantCount: MetricConfig = {
  "key": "market-milk-plant-count",
  "title": "飲用牛乳を作る工場の数",
  "description": "牛乳や加工乳を作った工場の数。",
  "note": "毎年12月31日現在。",
  "unit": "工場",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004044009",
    "cdCat02": "1014",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "牛乳乳製品統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004044009"
  },
  "denominator": "none",
  "surveyId": "milk-dairy-statistics",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111785",
        "cdCat02": "1014",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "牛乳乳製品統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111785"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
