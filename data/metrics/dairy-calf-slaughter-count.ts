import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCalfSlaughterCount: MetricConfig = {
  "key": "dairy-calf-slaughter-count",
  "title": "乳用種の子牛のと畜頭数",
  "description": "と畜場で食肉に処理した乳用種の子牛の頭数。",
  "note": "育てた県ではなく、と畜した県に数える。値が無い県は、該当が無いか公表されていない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001882460",
    "cdCat02": "027",
    "areaTables": "livestock-slaughter",
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001882460"
  },
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "e-Stat の県ごとの累年の表に、2009年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1985,
    "to": 2009
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
