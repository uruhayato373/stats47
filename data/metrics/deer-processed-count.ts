import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const deerProcessedCount: MetricConfig = {
  "key": "deer-processed-count",
  "title": "食肉処理施設で解体したシカの頭数",
  "subtitle": "ジビエ利用",
  "description": "食肉処理施設で1年間に解体したシカの頭数。",
  "note": "2024年度。捕獲した頭数の全体ではない。施設が少なく公表されない県と、実績のない県は値を載せていない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004046298",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "野生鳥獣資源利用実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004046298"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
