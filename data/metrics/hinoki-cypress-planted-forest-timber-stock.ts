import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hinokiCypressPlantedForestTimberStock: MetricConfig = {
  "key": "hinoki-cypress-planted-forest-timber-stock",
  "title": "ヒノキの人工林の蓄積量",
  "description": "ヒノキの人工林にある立ち木の幹の体積の合計。",
  "note": "森林法にもとづく森林計画の対象の森林の値（令和4年3月31日現在）。",
  "unit": "千m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066563",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林資源の現況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066563"
  },
  "denominator": "none",
  "surveyId": "forest-resources-status",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
