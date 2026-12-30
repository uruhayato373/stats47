import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pigSlaughterCount: MetricConfig = {
  "key": "pig-slaughter-count",
  "title": "豚のと畜頭数",
  "subtitle": "年計",
  "description": "1年間にと畜場で食肉に処理した豚の頭数。",
  "note": "2024年。と畜場のある県で数える。飼っている頭数ではない。福井・滋賀・和歌山・山口は実績がなく、値を載せていない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004037197",
    "cdCat02": "1001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037197"
  },
  "surveyId": "livestock-distribution-survey",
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
