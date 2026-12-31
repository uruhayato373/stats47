import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodChipFromMillResidueVolume: MetricConfig = {
  "key": "wood-chip-from-mill-residue-volume",
  "title": "工場の端材からつくる木材チップの量",
  "description": "製材工場などで出る端材を原料にして生産した木材チップの量。",
  "note": "木材チップ工場（製材工場などとの兼営を含む）が対象。",
  "unit": "千t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017634",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1003",
        "1004"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017634"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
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
