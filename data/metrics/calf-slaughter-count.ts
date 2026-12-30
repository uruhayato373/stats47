import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const calfSlaughterCount: MetricConfig = {
  "key": "calf-slaughter-count",
  "title": "子牛のと畜頭数",
  "description": "1年間にと畜場で食肉に処理した子牛の頭数。",
  "note": "2024年。と畜場のある県で数える。飼っている頭数ではない。東京・富山・福井・滋賀・京都・和歌山・山口・香川・高知は実績がなく、順位に含まない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004037197",
    "cdCat02": "1020",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037197"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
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
  "isActive": true,
};
